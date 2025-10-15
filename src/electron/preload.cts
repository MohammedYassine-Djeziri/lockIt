import { UpdateUser } from "../backend/entities/user";

const {ipcRenderer , contextBridge  } = require('electron');
const electron = require('electron');


const users = {
    getUserById: (id: number) => ipcRenderer.invoke('getUserById', id),
    deleteUserById: (id: number) => {ipcRenderer.invoke('deleteUserById', id)},
    updateUserById: (id: number, newUser:UpdateUser) => {ipcRenderer.invoke('updateUserById', id, newUser)},
    getUsers: () => ipcRenderer.invoke('getUsers'),
    createUser: (newUser: UpdateUser) => {ipcRenderer.invoke('createUser', newUser)},
}

//u can add more entities here and export them to the window api object
//
const Window_api =
{
    user : users
}

electron.contextBridge.exposeInMainWorld('api', Window_api);