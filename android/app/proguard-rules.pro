-keep class com.investtracker.** { *; }
-keepclassmembers class * {
    @com.google.firebase.database.IgnoreExtraProperties <fields>;
}
-keepattributes Signature
-keepattributes *Annotation*
