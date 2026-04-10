import React from 'react'
import Header from './Header'
import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import Categories from './Categories.jsx'
import { AiOutlineLike, AiFillLike  } from "react-icons/ai";
import './Home.css'
import './Header.css'
import { MdDelete } from "react-icons/md";

const MyProducts = () => {

    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [refresh, setRefresh] = useState(false);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [search, setSearch] = useState("");

    // useEffect(() => {
    //     if(!localStorage.getItem('token')) {
    //         navigate("/login");
    //     }
        
    // }, [])
    useEffect(() => {
        const url = `${process.env.REACT_APP_API_URL}/my-products`;
        const data = { userId: localStorage.getItem('userId')};
        axios.post(url, data)
        .then((res) => {
          if(res.data.products) {
            setProducts(res.data.products);
            setFilteredProducts(res.data.products);
          }
        })
        .catch((err) => {
          console.log(err);
          alert('server err');
        })
    }, [refresh])


    const handlesearch = (value) => {
      setSearch(value);
    }

    const handleClick = () => {
      const filteredProducts = products.filter((item) => {
        if(item.pname.toLowerCase().includes(search.toLowerCase()) || 
           item.pdesc.toLowerCase().includes(search.toLowerCase()) || 
           item.category.toLowerCase().includes(search.toLowerCase())) {
          return item;
        }
      })
      setFilteredProducts(filteredProducts);
    }

    const handleCategory = (value) => {
      let filteredProducts;
      if(value === "all") {
        filteredProducts = products;
      } else {
        filteredProducts = products.filter((item) => {
         if(item.category.toLowerCase() == (value.toLowerCase())) {
           return item;
          }
        })
      }
      
      setFilteredProducts(filteredProducts);
    }

    const handleLike = (productId) => {
      let userId = localStorage.getItem('userId');

      const url = `${process.env.REACT_APP_API_URL}/like-product`;
      const data = { userId, productId };
      axios.post(url, data)
      .then((res) => {
        if(res.data.message) {
          alert(res.data.message);
        }
        
      })
      .catch((err) => {
        alert("server err");
      })
    }
      
      const handleDel = (productId) => {

        if(!localStorage.getItem('userId')) {
            alert("Login first");
            return;
        }

        const url = `${process.env.REACT_APP_API_URL}/delete-product`;
        const data = { productId , userId: localStorage.getItem('userId')};
        axios.post(url, data)
        .then((res) => {
            if(res.data.message) {
                setRefresh(!refresh);
            }
        })
        .catch((err) => {
            alert("server err");
        })
      }

  return (
    <div>
      <Header search = {search} handlesearch={handlesearch} handleClick={handleClick}/>
      <Categories handleCategory={handleCategory}/>
      
      

      <div className="d-flex justify-content-center flex-wrap">
        {filteredProducts && filteredProducts.length > 0 &&
      filteredProducts.map((item, index) => {
        return (
          <div className="card m-3" key = {item._id}>

            
            <img width="200px" height='200px' src = {`${process.env.REACT_APP_API_URL}/` + item.pimage}></img>
            <p className="m-2">{item.pname} | {item.category}</p>
            <p className="m-2 text-success">{item.pdesc}</p>
            <h3 className="m-2 text-success">₹{item.price}</h3>
            <MdDelete onClick = {() => handleDel(item._id)} className='delete-icon'/>
            <Link className="m-2 text-success" to = {`/edit-product/${item._id}`}>EDIT</Link>


          </div>
        )
      })}
      </div>
      
    </div>
  )
}

export default MyProducts
