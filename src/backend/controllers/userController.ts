import {  getUsers , getUserById , deleteUserById , updateUserById , createUser   } from "../db/userDb.js";

const GetUsers = () => {
    return getUsers();
}

const GetUserById = (id: number) => {
    return getUserById(id);
}

const DeleteUserById = (id: number) => {
    deleteUserById(id);
}



const UpdateUserById = async (id: number, newUser: { email: string, username : string,password : string,createdAt : Date,updatedAt: Date }) => {
    await updateUserById(id, newUser);
}

const CreateUser = async (newUser: { email: string, username : string,password : string,createdAt : Date,updatedAt: Date
 }) => {
    await createUser(newUser);
}

export{ GetUsers , GetUserById , DeleteUserById , UpdateUserById , CreateUser  };