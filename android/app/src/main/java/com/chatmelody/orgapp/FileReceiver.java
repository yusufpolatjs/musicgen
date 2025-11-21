package com.chatmelody.orgapp;

import android.util.Log;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.bridge.Arguments;
import com.facebook.react.modules.core.DeviceEventManagerModule;

public class FileReceiver extends ReactContextBaseJavaModule {
    private static final String TAG = "FileReceiver";
    private static FileReceiver instance;
    private ReactApplicationContext reactContext;
    private boolean isInitialized = false;

    public FileReceiver(ReactApplicationContext reactContext) {
        super(reactContext);
        this.reactContext = reactContext;
        instance = this;
        isInitialized = true;
        Log.d(TAG, "FileReceiver initialized with context: " + reactContext);
    }

    @Override
    public String getName() {
        return "FileReceiver";
    }

    public static void emitSharedFile(String filePath) {
        Log.d(TAG, "Attempting to emit file: " + filePath);
        if (instance != null && instance.isInitialized) {
            try {
                WritableMap params = Arguments.createMap();
                if (filePath == null || filePath.isEmpty()) {
                    Log.w(TAG, "File path is null or empty");
                    return;
                }

                params.putString("filePath", filePath);
                instance.sendEvent("onFileShared", params);
                Log.d(TAG, "File event emitted successfully with path: " + filePath);
            } catch (Exception e) {
                Log.e(TAG, "Error emitting file event", e);
            }
        } else {
            Log.e(TAG, "FileReceiver instance is null or not initialized. Instance: " + instance + ", Initialized: "
                    + (instance != null ? instance.isInitialized : false));
        }
    }

    private void sendEvent(String eventName, WritableMap params) {
        try {
            if (reactContext != null && reactContext.hasCurrentActivity()) {
                reactContext
                        .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                        .emit(eventName, params);
                Log.d(TAG, "Event sent: " + eventName + " with params: " + params.toString());
            } else {
                Log.e(TAG, "React context is null or activity is not available");
            }
        } catch (Exception e) {
            Log.e(TAG, "Error sending event", e);
        }
    }
}