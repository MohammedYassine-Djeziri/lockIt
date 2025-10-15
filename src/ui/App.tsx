import { useEffect, useState } from "react";
import Button from "./components/Button";
import "./App.css";
import type { User } from "./entities/user";

function App() {
  const [users, setUsers] = useState<User[]>([]);
  const [isUpdating, setIsUpdating] = useState(false);

  const generateRandomNumber = () => Math.floor(Math.random() * 1000000);

  useEffect(() => {
    const fetchUsers = async () => {
      //@ts-ignore
      const fetchedUsers = await window.api.user.getUsers();
      setUsers(fetchedUsers);
    };
    fetchUsers();
  }, [isUpdating]);

  const handleDelete = async (id: number) => {
    //@ts-ignore
    await window.api.user.deleteUserById(id);
    setUsers(users.filter((user) => user.id !== id));
  };

  const handleUpdate = async (id: number) => {
    setIsUpdating(!isUpdating);
    const randomNum = generateRandomNumber();
    const newUser = {
      email: "user" + randomNum.toString() + "@gmail.com",
      username: "username" + randomNum.toString(),
      password: "",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    //@ts-ignore
    await window.api.user.updateUserById(id, newUser);
  };

  const handleCreate = async () => {
    const randomNum = generateRandomNumber();
    const newUser = {
      email: "user" + randomNum.toString() + "@gmail.com",
      username: "username" + randomNum.toString(),
      password: "",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    //@ts-ignore
    await window.api.user.createUser(newUser);
    setIsUpdating(!isUpdating);
  };

  //simulate post , delete , update
  //@ts-ignore

  return (
    <>
      <h1 style={{ marginTop: "1rem" }}>Users:</h1>
      <ul className="list-group">
        {users.map((user, index) => (
          <>
            {" "}
            <li key={index} className="list-group-item">
              {user.username} - {user.email} {"  "}
              <Button Type="primary" OnClick={() => handleDelete(user.id)}>
                delete
              </Button>
              <Button Type="danger" OnClick={() => handleUpdate(user.id)}>
                update
              </Button>
            </li>
            <hr />
          </>
        ))}
      </ul>

      <Button Type="success" OnClick={handleCreate}>
        Create New User
      </Button>
    </>
  );
}

export default App;
