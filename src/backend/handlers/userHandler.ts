import type { IpcMain } from "electron";
import {  GetUserById , UpdateUserById , CreateUser , DeleteUserById , GetUsers } from '../controllers/userController.js';
import type { User } from "@prisma/client";
import type {UpdateUser} from "../entities/user.js"


//like routers in express add other handlers for other entities
class userHandler {

    private _ipcMain: IpcMain|null = null;

    constructor(  ipcMain: IpcMain) {
        this._ipcMain = ipcMain;
        this._ipcMain.handle('getUserById', (event, args) => 
        {
        return GetUserById(args.id).then(d=>d);
        });

        this._ipcMain.handle('deleteUserById', (event, id: number) => 
        {
            console.log("deleting here with id = " , id);
            
        DeleteUserById(id);
        });

        this._ipcMain.handle('updateUserById', (event , id: number, newUser:UpdateUser) => 
        {
        UpdateUserById(id, newUser );
        });

        this._ipcMain.handle('getUsers', (event) => 
        {
        return GetUsers();
        });

        this._ipcMain.handle('createUser', (event, newUser:UpdateUser) => 
        {
        CreateUser(newUser);
        });
    }
}



export { userHandler };