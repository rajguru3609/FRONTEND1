import React from 'react'
import { useEffect, useState } from 'react'
import { useNavigate, Link, useParams } from 'react-router-dom'
import Header from './Header';
import axios from 'axios';
import categories from './CategoriesList';


const EditProduct = () => {
    const navigate = useNavigate();

    const p = useParams();
    
    
    //const [product, setProduct] = useState();
    const [pname, setPname] = useState("");
    const [pdesc, setPdesc] = useState("");
    const [price, setPrice] = useState("");
    const [category, setCategory] = useState("Fashion");
    const [pimage, setPimage] = useState("");
    const [poldimage, setPoldimage] = useState("");


    useEffect(()=> {
        if(!localStorage.getItem('token')) {
            navigate("/login");
        }

        const url = `${process.env.REACT_APP_API_URL}/get-product/` + p.productId;
        axios.get(url)
        .then((res) => {
            if(res.data.product) {
                const product = res.data.product;
                setPname(product.pname);
                setPdesc(product.pdesc);
                setPrice(product.price);
                setCategory(product.category);
                setPoldimage(product.pimage);
            }
        })
        .catch((err) => {
            alert('server err');
        })
    }, [])

    const handleAPI = () => {
        const formData = new FormData();
        formData.append("pId", p.productId);
        formData.append("pname", pname);
        formData.append("pdesc", pdesc); 
        formData.append("price", price); 
        formData.append("category", category); 
        if(pimage) {
          formData.append("pimage", pimage); 
        } 
        formData.append("addedBy", localStorage.getItem('userId'));  

        const url = `${process.env.REACT_APP_API_URL}/edit-product`;

        axios.post(url, formData)
        .then((res)=>{
            console.log(res)
            if (res.data.message) {
                
                navigate("/my-products");
            }
        })
        .catch((err)=>{
            console.log(err);
        })
    }

  return (
    <div>
      <Header/>
      <div className='p-3'>
        <h2>EDIT PRODUCT</h2>
        <label>Product Name</label>
        <input type="text" className="form-control" value={pname} onChange={(e)=>setPname(e.target.value)}></input>
        <label>Product Description</label>
        <input type="text" className="form-control" value={pdesc} onChange={(e)=>setPdesc(e.target.value)}></input>
        <label>Product Price</label>
        <input type="text" className="form-control" value={price} onChange={(e)=>setPrice(e.target.value)}></input>
        <label>Product Category</label>
        <select className="form-control" value={category} onChange={(e)=>setCategory(e.target.value)}>
          {categories.map((item, index) =>{
            return (
              <option key={index}>{item}</option>
            )
          })}
          {/* <option> Pen </option>
          <option> Mobiles </option>
          <option> Fashion </option> */}
        </select>
        <label>Product Image</label>
        <input style = {{width: '50%'}} type="file" className="form-control" onChange={(e)=>setPimage(e.target.files[0])}></input>
        <img width= '100px' src = {`${process.env.REACT_APP_API_URL}/` + poldimage}></img><br></br>
        <button onClick = {handleAPI} className="btn btn-primary mt-3">SUBMIT</button>
      </div>
    </div>
  )
}

export default EditProduct
