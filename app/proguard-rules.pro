# Keep WebView @JavascriptInterface bridge methods intact under R8
-keepclassmembers class com.example.caloriengine.MainActivity$WebAppInterface {
    @android.webkit.JavascriptInterface <methods>;
}
-keepattributes JavascriptInterface,Annotation

# Keep Room entities/database if reflection is used
-keep class com.example.caloriengine.protocol.data.** { *; }
