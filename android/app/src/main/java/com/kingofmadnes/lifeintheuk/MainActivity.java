package com.kingofmadnes.lifeintheuk;

import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Local plugins are not auto-discovered; register before the bridge starts.
        registerPlugin(StoreKitPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
