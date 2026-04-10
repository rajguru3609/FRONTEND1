import './index.css';
import App from './App';


import * as React from "react";
import { createRoot } from "react-dom/client";
import {
  createBrowserRouter,
  RouterProvider,
  Route,
  Link,
} from "react-router-dom";
import Home from './components/Home';
import Login from './components/Login';
import Signup from './components/Signup';
import AddProduct from './components/AddProduct';
import LikedProducts from './components/LikedProducts';
import ProductDetail from './components/ProductDetail';
import CategoryPage from './components/CategoryPage';
import MyProducts from './components/MyProducts';
import MyPofile from './components/MyPofile';
import EditProduct from './components/EditProduct';


const router = createBrowserRouter([
  {
    path: "/",
    element: (<Home/>),
  },
  {
    path: "about",
    element: <div>About</div>,
  },
  {
    path: "/login",
    element: ( <Login/> )
  },
  {
    path: "/signup",
    element: ( <Signup/> )
  },
  {
    path: "/add-product",
    element: ( <AddProduct/> )
  },
  {
    path: "/liked-product",
    element: ( <LikedProducts/> )
  },
  {
    path: "/product/:productId",
    element: ( <ProductDetail/> )
  },
  {
    path: "/category/:catName",
    element: ( <CategoryPage/> )
  },
  {
    path: "/my-products",
    element: ( <MyProducts/> )
  },
  {
    path: "/my-profile",
    element: ( <MyPofile/> )
  },
  {
    path: "/edit-product/:productId",
    element: ( <EditProduct/> )
  },
]);

createRoot(document.getElementById("root")).render(
  <RouterProvider router={router} />
);
