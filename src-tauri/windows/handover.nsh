; The Windows installer takes over from "Office In 1" (Martin, 2026-12-16: the installer and the Start menu still said
; "Office In 1" after the suite became In 1 Suite).
;
; The installer keeps everything under its product name: the folder it installs in, its line in "Installed apps", its
; registry keys and its shortcuts. With a new product name alone, Windows would have had two apps side by side: the new
; one in a new folder, and the old "Office In 1" still listed, still in the Start menu, never updated again. So:
;  - before the files are copied: when "Office In 1" is installed, the new version goes into the SAME folder. The app
;    that is running from there is then closed and replaced as in any update, and a taskbar pin keeps working;
;  - after the install: the old shortcuts take the new name (Start menu and desktop), and the old line in "Installed
;    apps" and the old registry keys go.
; People's documents and settings are not touched: they are kept under the identifier (io.github.fisbal.oi1), which
; does not change. A first install, with no "Office In 1" on the PC, does nothing here.
; Checked on a real Windows at every build: .github/workflows/build.yml, "The installer takes over from Office In 1".

!define OI1_OLD_NAME "Office In 1"

!macro OI1_RENAME_SHORTCUT FOLDER
  ${If} ${FileExists} "${FOLDER}\${OI1_OLD_NAME}.lnk"
    ${If} ${FileExists} "${FOLDER}\${PRODUCTNAME}.lnk"
      Delete "${FOLDER}\${OI1_OLD_NAME}.lnk"
    ${Else}
      Rename "${FOLDER}\${OI1_OLD_NAME}.lnk" "${FOLDER}\${PRODUCTNAME}.lnk"
    ${EndIf}
  ${EndIf}
!macroend

!macro NSIS_HOOK_PREINSTALL
  ; $R8: the folder "Office In 1" was installed in, $R9: the folder this installer had picked
  ReadRegStr $R8 SHCTX "${MANUKEY}\${OI1_OLD_NAME}" ""
  ${If} $R8 != ""
  ${AndIf} $R8 != $INSTDIR
  ${AndIf} ${FileExists} "$R8\${MAINBINARYNAME}.exe"
    StrCpy $R9 $INSTDIR
    StrCpy $INSTDIR $R8
    SetOutPath $INSTDIR
    RMDir $R9 ; the empty folder just made under the new name (a folder with anything in it stays)
  ${EndIf}
!macroend

!macro NSIS_HOOK_POSTINSTALL
  ReadRegStr $R8 SHCTX "${MANUKEY}\${OI1_OLD_NAME}" ""
  ${If} $R8 != ""
    ; Taken over (same folder), or only traces of an install whose files are gone: one app is left, under the new name.
    ${If} $R8 == $INSTDIR
    ${OrIfNot} ${FileExists} "$R8\${MAINBINARYNAME}.exe"
      !insertmacro OI1_RENAME_SHORTCUT "$SMPROGRAMS"
      !insertmacro OI1_RENAME_SHORTCUT "$DESKTOP"
      DeleteRegKey SHCTX "${WINDOWSUNINSTKEY}\${OI1_OLD_NAME}"
      DeleteRegKey SHCTX "${MANUKEY}\${OI1_OLD_NAME}"
    ${EndIf}
  ${EndIf}
!macroend
