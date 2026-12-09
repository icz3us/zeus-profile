"use client";

import { memo, type Dispatch, type SetStateAction } from "react";
import { ContactsApp, ProfileApp, ProjectsApp, SettingsApp, TerminalApp } from "./Applications";
import type { AppId, Preferences } from "./types";

interface Props {
  id: AppId;
  open: (id: AppId) => void;
  close: (id: AppId) => void;
  preferences: Preferences;
  setPreferences: Dispatch<SetStateAction<Preferences>>;
  resetPositions: () => void;
  storageWarning: string;
}

// Moving/focusing a window must not re-render every application's content.
export const ApplicationContent = memo(function ApplicationContent(props: Props) {
  switch (props.id) {
    case "profile": return <ProfileApp open={props.open}/>;
    case "projects": return <ProjectsApp/>;
    case "contacts": return <ContactsApp/>;
    case "terminal": return <TerminalApp open={props.open} close={props.close} preferences={props.preferences} setPreferences={props.setPreferences}/>;
    case "settings": return <SettingsApp preferences={props.preferences} setPreferences={props.setPreferences} resetPositions={props.resetPositions} storageWarning={props.storageWarning}/>;
  }
});
