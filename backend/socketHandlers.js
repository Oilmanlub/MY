const crypto = require('crypto');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const pendingCodes = new Map(); // Store code -> deviceId mapping

// Input validation helpers
function isValidDeviceId(id) {
    return typeof id === 'string' && id.length > 0 && id.length <= 255;
}

function isValidPhoneNumber(phone) {
    return typeof phone === 'string' && /^\+?[\d\s\-()]{1,20}$/.test(phone);
}

function isValidToken(token) {
    return typeof token === 'string' && token.length > 0 && token.length <= 500;
}

function isValidCode(code) {
    return typeof code === 'string' && /^\d{6}$/.test(code);
}

function setupSocketHandlers(io, activeSockets) {
    io.on('connection', (socket) => {
        console.log('Client connected:', socket.id);

        // 1. Mobile Registration (Step 1: Identify Device)
        socket.on('register-mobile', async (data) => {
            const { deviceId, token, name } = data;
            
            // Validate required fields
            if (!isValidToken(token)) {
                return socket.emit('error', { message: 'Invalid token' });
            }
            if (!isValidDeviceId(deviceId)) {
                return socket.emit('error', { message: 'Invalid device ID' });
            }
            
            console.log(`Device registering: ${name || 'Unknown'} (${deviceId})`);

            try {
                // Seed default user if not exists
                let user = await prisma.user.findFirst();
                if (!user) {
                    user = await prisma.user.create({
                        data: { username: 'default_user' }
                    });
                }

                const device = await prisma.device.upsert({
                    where: { token: token },
                    update: { name: name },
                    create: {
                        token: token,
                        name: name,
                        userId: user.id
                    }
                });

                activeSockets.set(device.id, socket.id);
                socket.join(device.id); // Join dedicated room for isolation
                
                socket.emit('registered', { success: true, dbId: device.id });
            } catch (err) {
                console.error('Registration error:', err);
                socket.emit('error', { message: 'DB Registration failed' });
            }
        });

        // 2. Mobile Pairing (Step 2: Generate Code)
        socket.on('request-pairing-code', (data) => {
            const { deviceId } = data;
            
            if (!isValidDeviceId(deviceId)) {
                return socket.emit('error', { message: 'Invalid device ID' });
            }
            
            const code = Math.floor(100000 + Math.random() * 900000).toString();
            pendingCodes.set(code, deviceId);
            
            // Code expires in 5 minutes
            setTimeout(() => pendingCodes.delete(code), 5 * 60 * 1000);
            
            socket.emit('pairing-code', { code });
            console.log(`Pairing code generated for device ${deviceId}: ${code}`);
        });

        // 3. Dashboard Pairing (Step 3: Link Dashboard to Device)
        socket.on('pair-dashboard', async (data) => {
            const { code } = data;
            
            if (!isValidCode(code)) {
                return socket.emit('pairing-failed', { message: 'Invalid code format' });
            }
            
            const deviceId = pendingCodes.get(code);

            if (!deviceId) {
                return socket.emit('pairing-failed', { message: 'Invalid or expired code' });
            }

            try {
                // Generate a secret if it doesn't exist
                const secret = crypto.randomBytes(32).toString('hex');
                const device = await prisma.device.update({
                    where: { id: deviceId },
                    data: { pairingSecret: secret }
                });

                pendingCodes.delete(code);
                socket.join(device.id);
                
                socket.emit('pairing-success', { 
                    deviceId: device.id, 
                    pairingSecret: secret // Sent once during pairing
                });
                
                console.log(`Dashboard paired with device: ${device.name}`);
            } catch (err) {
                socket.emit('pairing-failed', { message: 'Database error' });
            }
        });

        // 4. Session Recovery
        socket.on('reconnect-dashboard', async (data) => {
            const { deviceId } = data;
            
            if (!isValidDeviceId(deviceId)) {
                return socket.emit('error', { message: 'Invalid device ID' });
            }
            
            socket.join(deviceId);
            socket.emit('session-recovered', { deviceId });
            console.log(`Dashboard recovered session for room: ${deviceId}`);
        });

        // 5. Secure Dialing (Step 4: Execute with HMAC)
        socket.on('dashboard-call', async (data) => {
            const { deviceId, phoneNumber, signature } = data;
            
            // Validate required fields
            if (!isValidDeviceId(deviceId)) {
                return socket.emit('error', { message: 'Invalid device ID' });
            }
            if (!isValidPhoneNumber(phoneNumber)) {
                return socket.emit('error', { message: 'Invalid phone number' });
            }
            
            try {
                const device = await prisma.device.findUnique({
                    where: { id: deviceId }
                });

                if (!device || !device.pairingSecret) {
                    return socket.emit('error', { message: 'Device not found or not securely paired' });
                }

                // Verify Signature (Required for security)
                if (!signature) {
                    console.warn(`SECURITY ALERT: Missing signature from dashboard! Target: ${phoneNumber}`);
                    return socket.emit('error', { message: 'Signature required for dial requests' });
                }
                
                const expectedSignature = crypto
                    .createHmac('sha256', device.pairingSecret)
                    .update(phoneNumber)
                    .digest('hex');

                if (signature !== expectedSignature) {
                    console.warn(`SECURITY ALERT: Invalid signature from dashboard! Target: ${phoneNumber}`);
                    return socket.emit('error', { message: 'Invalid cryptographic signature' });
                }

                console.log(`Routing dial: ${phoneNumber} to device ${device.name}`);
                io.to(deviceId).emit('force-dial', { phoneNumber });

                // Save call log
                const user = await prisma.user.findFirst();
                if (user) {
                    await prisma.callLog.create({
                        data: {
                            phoneNumber: phoneNumber,
                            status: 'initiated',
                            userId: user.id
                        }
                    });
                }
            } catch (err) {
                socket.emit('error', { message: 'Dial routing failed' });
            }
        });

        // 6. Pro Feature: Live Status Reporting
        socket.on('report-status', (data) => {
            const { deviceId, status, battery, signal } = data;
            
            if (!isValidDeviceId(deviceId)) {
                return socket.emit('error', { message: 'Invalid device ID' });
            }
            
            console.log(`Device ${deviceId} reporting status: ${status || 'Unknown'}`);
            // Broadcast to the pairing room so the dashboard sees it
            socket.to(deviceId).emit('phone-status-update', { 
                status, 
                battery, 
                signal 
            });
        });

        socket.on('disconnect', () => {
            for (let [deviceId, socketId] of activeSockets.entries()) {
                if (socketId === socket.id) {
                    activeSockets.delete(deviceId);
                    break;
                }
            }
        });
    });
}

module.exports = { setupSocketHandlers };
