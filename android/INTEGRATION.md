# MyPhoneSaaS - Android Companion App Logic

To integrate your Android phone with the SaaS dashboard, implement the following components in your Android project.

## 1. Firebase Messaging Service
This service runs in the background and listens for signals from the SaaS backend.

```kotlin
class MyFCMService : FirebaseMessagingService() {
    override fun onMessageReceived(remoteMessage: RemoteMessage) {
        // Check if message contains a data payload.
        remoteMessage.data.isNotEmpty().let {
            val type = remoteMessage.data["type"]
            val phoneNumber = remoteMessage.data["phoneNumber"]

            if (type == "DIAL_NUMBER" && phoneNumber != null) {
                triggerNativeDialer(phoneNumber)
            }
        }
    }

    private fun triggerNativeDialer(number: String) {
        val intent = Intent(Intent.ACTION_CALL).apply {
            data = Uri.parse("tel:$number")
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        
        // Ensure you have CALL_PHONE permission requested at runtime
        if (ActivityCompat.checkSelfPermission(this, Manifest.permission.CALL_PHONE) == PackageManager.PERMISSION_GRANTED) {
            startActivity(intent)
        } else {
            // Fallback to ACTION_DIAL which pre-fills the number but needs user to tap Call
            val dialIntent = Intent(Intent.ACTION_DIAL).apply {
                data = Uri.parse("tel:$number")
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            startActivity(dialIntent)
        }
    }
}
```

## 2. Manifest Settings
Add the required permissions and service declaration to `AndroidManifest.xml`.

```xml
<uses-permission android:name="android.permission.CALL_PHONE" />
<uses-permission android:name="android.permission.INTERNET" />

<service
    android:name=".MyFCMService"
    android:exported="false">
    <intent-filter>
        <action android:name="com.google.firebase.MESSAGING_EVENT" />
    </intent-filter>
</service>
```

## 3. Device Registration
On app launch, get the FCM token and send it to the SaaS backend.

```kotlin
FirebaseMessaging.getInstance().token.addOnCompleteListener { task ->
    if (!task.isSuccessful) return@addOnCompleteListener
    val token = task.result
    val userId = "USER_ID_FROM_LOGIN"
    
    // Register with MyPhoneSaaS Backend
    registerDeviceWithSaaS(userId, token)
}
```

## 4. Required Permissions
To make calls directly without the dialer screen, you MUST request the `android.permission.CALL_PHONE` permission at runtime.
