import { contextBridge } from "electron/renderer";
import { commands } from "./commands";

contextBridge.exposeInMainWorld("commands", commands);
