package com.chatmelody.orgapp

import android.content.Intent
import android.os.Bundle
import android.util.Log
import android.os.Build
import android.content.ContentResolver
import android.content.ContentUris
import android.net.Uri
import android.provider.DocumentsContract
import android.provider.MediaStore
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate
import java.io.File
import java.io.FileOutputStream
import java.io.InputStream

import expo.modules.ReactActivityDelegateWrapper

class MainActivity : ReactActivity() {

  override fun onCreate(savedInstanceState: Bundle?) {
    // Set the theme to AppTheme BEFORE onCreate to support
    // coloring the background, status bar, and navigation bar.
    // This is required for expo-splash-screen.
    setTheme(R.style.AppTheme);
    super.onCreate(savedInstanceState)
    handleIntent(intent)
  }

  override fun onNewIntent(intent: Intent) {
    super.onNewIntent(intent)
    handleIntent(intent)
  }

  private fun handleIntent(intent: Intent) {
    Log.d("MainActivity", "Intent action: ${intent.action}")
    
    when (intent.action) {
      Intent.ACTION_SEND -> {
        val sharedFile = intent.getParcelableExtra<Uri>(Intent.EXTRA_STREAM)
        Log.d("MainActivity", "Shared file URI: $sharedFile")
        
        sharedFile?.let {
          val filePath = getRealPathFromUri(it)
          Log.d("MainActivity", "File path: $filePath")
          if (filePath != null) {
            FileReceiver.emitSharedFile(filePath)
          }
        }
      }
    }
  }

  private fun getRealPathFromUri(uri: Uri): String? {
    try {
      Log.d("MainActivity", "Getting real path for URI: $uri")
      
      // WhatsApp veya diğer özel provider'lar için
      if (uri.authority?.contains("whatsapp") == true || 
          uri.authority?.contains("export_chat_folder") == true) {
        return copyFileToCache(uri)
      }

      // Content URI kontrolü
      if (ContentResolver.SCHEME_CONTENT == uri.scheme) {
        if (DocumentsContract.isDocumentUri(this, uri)) {
          // Document URI
          val docId = DocumentsContract.getDocumentId(uri)
          Log.d("MainActivity", "Document ID: $docId")
          
          if ("com.android.providers.downloads.documents" == uri.authority) {
            val contentUri = ContentUris.withAppendedId(
              Uri.parse("content://downloads/public_downloads"),
              docId.toLong()
            )
            return getDataColumn(contentUri, null, null)
          }
        } else {
          // Normal content URI
          return getDataColumn(uri, null, null)
        }
      } else if (ContentResolver.SCHEME_FILE == uri.scheme) {
        // File URI
        return uri.path
      }
      
      // Son çare olarak dosyayı cache'e kopyala
      return copyFileToCache(uri)
    } catch (e: Exception) {
      Log.e("MainActivity", "Error getting real path from URI", e)
    }
    return null
  }

  private fun copyFileToCache(uri: Uri): String? {
    try {
      val inputStream = contentResolver.openInputStream(uri)
      val fileName = "shared_file_${System.currentTimeMillis()}"
      val cacheFile = File(cacheDir, fileName)
      
      inputStream?.use { input ->
        FileOutputStream(cacheFile).use { output ->
          input.copyTo(output)
        }
      }
      
      Log.d("MainActivity", "File copied to cache: ${cacheFile.absolutePath}")
      return cacheFile.absolutePath
    } catch (e: Exception) {
      Log.e("MainActivity", "Error copying file to cache", e)
    }
    return null
  }

  private fun getDataColumn(uri: Uri, selection: String?, selectionArgs: Array<String>?): String? {
    var cursor: android.database.Cursor? = null
    val column = "_data"
    val projection = arrayOf(column)

    try {
      cursor = contentResolver.query(uri, projection, selection, selectionArgs, null)
      if (cursor?.moveToFirst() == true) {
        val columnIndex = cursor.getColumnIndexOrThrow(column)
        return cursor.getString(columnIndex)
      }
    } catch (e: Exception) {
      Log.e("MainActivity", "Error querying content resolver", e)
    } finally {
      cursor?.close()
    }
    return null
  }

  /**
   * Returns the name of the main component registered from JavaScript. This is used to schedule
   * rendering of the component.
   */
  override fun getMainComponentName(): String = "main"

  /**
   * Returns the instance of the [ReactActivityDelegate]. We use [DefaultReactActivityDelegate]
   * which allows you to enable New Architecture with a single boolean flags [fabricEnabled]
   */
  override fun createReactActivityDelegate(): ReactActivityDelegate {
    return ReactActivityDelegateWrapper(
          this,
          BuildConfig.IS_NEW_ARCHITECTURE_ENABLED,
          object : DefaultReactActivityDelegate(
              this,
              mainComponentName,
              fabricEnabled
          ){})
  }

  /**
    * Align the back button behavior with Android S
    * where moving root activities to background instead of finishing activities.
    * @see <a href="https://developer.android.com/reference/android/app/Activity#onBackPressed()">onBackPressed</a>
    */
  override fun invokeDefaultOnBackPressed() {
      if (Build.VERSION.SDK_INT <= Build.VERSION_CODES.R) {
          if (!moveTaskToBack(false)) {
              // For non-root activities, use the default implementation to finish them.
              super.invokeDefaultOnBackPressed()
          }
          return
      }

      // Use the default back button implementation on Android S
      // because it's doing more than [Activity.moveTaskToBack] in fact.
      super.invokeDefaultOnBackPressed()
  }
}
