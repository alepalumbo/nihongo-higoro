package com.nihongohigoro.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
import java.io.File;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        removeServiceWorker();
        super.onCreate(savedInstanceState);
    }

    // Older APKs registered the web app's service worker. Its cache survives app
    // updates and kept showing the old version, so it is deleted before the
    // WebView starts. The user's data (localStorage) lives in another folder.
    private void removeServiceWorker() {
        File webview = new File(getApplicationInfo().dataDir, "app_webview");
        delete(new File(webview, "Default/Service Worker"));
        delete(new File(webview, "Service Worker"));
    }

    private static void delete(File file) {
        File[] children = file.listFiles();
        if (children != null) for (File child : children) delete(child);
        file.delete();
    }
}
