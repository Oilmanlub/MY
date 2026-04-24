const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { setupSocketHandlers } = require('./socketHandlers');
const { PrismaClient } = require('@prisma/client');

const { Bonjour } = require('bonjour-service');
const bonjour = new Bonjour();
const prisma = new PrismaClient();

// Rate limiting configuration
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: { error: 'Too many requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});

const app = express();
const server = http.createServer(app);

// Broadcast MyPhoneSaaS Service via mDNS
const service = bonjour.publish({ 
    name: 'MyPhoneSaaS Dashboard', 
    type: 'myphonesaas', 
    protocol: 'tcp', 
    port: 5000 
});

service.on('up', () => {
    console.log('🚀 Zero-Config Discovery: Billboard is UP on _myphonesaas._tcp');
});

// Use Helmet for production security headers
app.use(helmet());
app.use(cors());
app.use(express.json());

// Apply rate limiting to all API routes
app.use('/api/', apiLimiter);

// REST API Endpoints
app.get('/api/call-logs', async (req, res) => {
    try {
        const deviceId = req.query.deviceId;
        let whereClause = {};
        
        if (deviceId) {
            const device = await prisma.device.findUnique({
                where: { id: deviceId }
            });
            if (device) {
                whereClause = { userId: device.userId };
            }
        }
        
        const logs = await prisma.callLog.findMany({
            where: whereClause,
            orderBy: { createdAt: 'desc' },
            take: 50
        });
        res.json(logs);
    } catch (err) {
        console.error('Call logs fetch error:', err);
        res.status(500).json({ error: 'Failed to fetch call logs' });
    }
});

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

const io = new Server(server, {
    cors: {
        origin: process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : ["http://localhost:3000", "http://localhost:3001"],
        methods: ["GET", "POST"]
    }
});

// Source of truth for connected devices (In-memory bridge to Socket IDs)
const activeSockets = new Map(); // deviceId -> socketId

// Initialize Modular Handlers
setupSocketHandlers(io, activeSockets);

const PORT = process.env.PORT || 5000;
server.listen(PORT, '0.0.0.0', () => {
    console.log(`========================================`);
    console.log(`🚀 MyPhoneSaaS Pro Backend Started`);
    console.log(`📍 Port: ${PORT}`);
    console.log(`🔒 HMAC Security: ENABLED`);
    console.log(`========================================`);
});
