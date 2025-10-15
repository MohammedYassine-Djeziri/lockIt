import { createBrowserRouter } from "react-router-dom";
import React from "react";

import Layout from "./pages/Layout";
import HomePage from "./pages/HomePage";
import ErrorPage from "./pages/ErrorPage";

import PrivateRoutes from "./privateRoutes";
import Begin from "./pages/begin";
import AuthForm from "./components/AuthForm";
import Dashboard from "./components/Dashboard";
import Vault from "./components/Vault";
import Send from "./components/Send";
import Folder from "./components/Folder";
import App from "./App";

const router = createBrowserRouter([
   {
    path: "/",
    element: React.createElement(Layout),
    errorElement: React.createElement(ErrorPage),
    children: [
     // { index: true, element: React.createElement(Begin) },
      { index: true, element: React.createElement(App) },
      { path: "login", element: React.createElement(AuthForm) },
    ],
  },
  {
    element: React.createElement(PrivateRoutes),
    children: [
      {
        path: "home",
        element: React.createElement(HomePage),  
        children: [
           {
        index: true, 
        element: React.createElement(Vault) 
      },
      {
        path:'dashboard', 
        element: React.createElement(Dashboard) 
      },
      {
        path:'send', 
        element: React.createElement(Send) 
      },
      {
        path:'folder', 
        element: React.createElement(Folder)
      },
      
      
    ]
      },
     

    ],
  },
]);

export default router;