# PullThru Android R8 / ProGuard Keep Rules (Capacitor + WebView JS Bridge + SplashScreen)
-keep class com.getcapacitor.** { *; }
-keep class com.pullthru.za.** { *; }
-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod

-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

-keepclassmembers class * {
    @com.getcapacitor.PluginMethod <methods>;
}

-keep @com.getcapacitor.annotation.CapacitorPlugin class * { *; }
-keep class androidx.core.splashscreen.** { *; }

-dontwarn org.apache.cordova.**
-dontwarn com.getcapacitor.**
