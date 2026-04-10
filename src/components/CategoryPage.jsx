import React from 'react'
import Header from './Header'
import { useNavigate, useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import Categories from './Categories.jsx'
import { AiOutlineLike, AiFillLike  } from "react-icons/ai";
import './Home.css'
import './Header.css'

const CategoryPage = () => {

    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [refresh, setRefresh] = useState(true);
    const [likedProducts, setLikedProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [search, setSearch] = useState("");

    const param = useParams();

    // useEffect(() => {
    //     if(!localStorage.getItem('token')) {
    //         navigate("/login");
    //     }
        
    // }, [])
    useEffect(() => {
        const url = `${process.env.REACT_APP_API_URL}/category?search=` + param.catName;
        axios.get(url)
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

        const url2 = `${process.env.REACT_APP_API_URL}/liked-products`;
        const data2 = { userId: localStorage.getItem('userId')};
        axios.post(url2, data2)
        .then((res) => {
              if(res.data.products) {
                setLikedProducts(res.data.products);
            }
        })
        .catch((err) => {
            console.log(err);
              alert('server err');
        })
          
    }, [param, refresh])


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

    const handleLike = (productId, e) => {
      e.stopPropagation();
      let userId = localStorage.getItem('userId');
    
          if(!userId) {
            alert('Please login first');
            return;
          }


      const url = `${process.env.REACT_APP_API_URL}/like-product`;
      const data = { userId, productId };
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
    const handleDislike = (productId, e) => {
            e.stopPropagation()
    
            let userId = localStorage.getItem('userId');
    
          if(!userId) {
            alert('Please login first');
            return;
          }
    
          const url = `${process.env.REACT_APP_API_URL}/dislike-product`;
          const data = { userId, productId };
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

    const handleProduct = (id) => {
      navigate('/product/' + id);
    }

  return (
    <div>
      <Header search = {search} handlesearch={handlesearch} handleClick={handleClick}/>
      <Categories handleCategory={handleCategory}/>
      
      

      <div className="d-flex justify-content-center flex-wrap">
        {filteredProducts && filteredProducts.length > 0 &&
      filteredProducts.map((item, index) => {
        return (
          <div onClick={()=>handleProduct(item._id)} className="card m-3" key = {item._id}>

             <div  className='icon-con'>
                 { likedProducts.find((liked) => liked._id == item._id) ?  <AiFillLike onClick = {(e) =>  handleDislike(item._id, e) } className="icons2"/> : <AiFillLike onClick = {(e) =>  handleLike(item._id, e) } className="icons"/>}
                 {/* <AiFillLike className="icons"/> */}
             </div>
            
            <img width="250px" height='150px' style={{objectFit: 'contain'}} src = {`${process.env.REACT_APP_API_URL}/` + item.pimage}></img>
            <h3 className="m-2 price-text jersey-10-regular">₹ {item.price}/-</h3>
            <p className="m-2 edu-nsw-act-cursive-1">{item.pname} | {item.category}</p>
            <p className="m-2">{item.pdesc}</p>
            


          </div>
        )
      })}
      </div>
      
    </div>
  )
}

export default CategoryPage
