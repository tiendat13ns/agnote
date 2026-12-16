; Chạy ở cuối bộ cài (electron-builder tự nạp file này).
; Khi cập nhật, electron-builder giữ nguyên lối tắt cũ (trỏ tới agnote.exe,0) nên Windows hay hiện lại icon cũ đã lưu đệm.
; Ở đây cho các lối tắt ĐANG CÓ trỏ sang file icon riêng. Lần sau đổi logo: đổi tên logo-lines.ico ở đây, package.json và main.js.
!macro agnoteFixLink LNK
  ${if} ${FileExists} "${LNK}"
    CreateShortCut "${LNK}" "$appExe" "" "$INSTDIR\logo-lines.ico" 0 "" "" "${APP_DESCRIPTION}"
    ClearErrors
    WinShell::SetLnkAUMI "${LNK}" "${APP_ID}"
  ${endIf}
!macroend

!macro customInstall
  !insertmacro agnoteFixLink "$newStartMenuLink"
  !insertmacro agnoteFixLink "$newDesktopLink"
  !insertmacro agnoteFixLink "$APPDATA\Microsoft\Internet Explorer\Quick Launch\User Pinned\TaskBar\${SHORTCUT_NAME}.lnk"
  WriteRegStr SHELL_CONTEXT "${UNINSTALL_REGISTRY_KEY}" "DisplayIcon" "$INSTDIR\logo-lines.ico"
  System::Call 'Shell32::SHChangeNotify(i 0x8000000, i 0, i 0, i 0)'
!macroend
