// writing the prisma queries here than exporting them to the controller file 
// to keep the controller file clean and only focused on handling requests and responses

// Load environment variables
import dotenv from 'dotenv';
dotenv.config();

import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

const getUsers = async () => {
    const users = await prisma.user.findMany();
    return users;
}

const getUserById = async (id: number) => {
    const user = await prisma.user.findUnique({
        where: {
            id: id
        }
    });
    return user;
}

const createUser = async (newUser: {  email: string, username : string,password : string,createdAt : Date,updatedAt: Date
 }) => {
    await prisma.user.create({
        data: newUser

    });
}

const deleteUserById = async (id: number) => {
    await prisma.user.delete({
        where: {
            id: id
        }
    });
}

const updateUserById = async (id: number, newUser: { email: string, username : string,password : string,createdAt : Date,updatedAt: Date }) => {
    await prisma.user.update({
        where: {
            id: id
        },
        data: newUser
    });
}
export { getUsers , getUserById , deleteUserById , updateUserById , createUser  };