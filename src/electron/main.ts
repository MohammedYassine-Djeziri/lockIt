// Load environment variables FIRST before any other imports that use them
import dotenv from 'dotenv';
dotenv.config();

import {app , BrowserWindow, ipcMain } from 'electron'
import path from 'path'
import { isDev } from './util.js';
import { getPreloadPath } from './pathResolver.js';
import { IpcMain } from 'electron';
import {  GetUserById , UpdateUserById , CreateUser , DeleteUserById , GetUsers } from '../backend/controllers/userController.js';
import { env } from 'process';
import  {userHandler } from '../backend/handlers/userHandler.js'

type test = string



app.on('ready', () => {
  const mainWindow = new BrowserWindow({
   webPreferences: {
      preload: getPreloadPath(),
    },
  });
  if(isDev())
   {
      mainWindow.loadURL('http://localhost:5133');
      
   }
   else{
      mainWindow.loadFile
 (
   path.join(app.getAppPath()+ '/dist-react/index.html')
);}
});


//user listeners
const user_handler = new userHandler(ipcMain);

//ipcMain listeners
