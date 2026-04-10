import React from 'react'
import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import Header from './Header';
import axios from 'axios';
import categories from './CategoriesList';

const AddProduct = () => {
    const navigate = useNavigate();

    const [pname, setPname] = useState("");
    const [pdesc, setPdesc] = useState("");
    const [price, setPrice] = useState("");
    const [category, setCategory] = useState("Fashion");
    const [pimage, setPimage] = useState("");

    useEffect(()=> {
        if(!localStorage.getItem('token')) {
            navigate("/login");
        }
    }, [])

    const handleAPI = () => {
        const formData = new FormData();
        formData.append("pname", pname);
        formData.append("pdesc", pdesc); 
        formData.append("price", price); 
        formData.append("category", category); 
        formData.append("pimage", pimage);
        formData.append("addedBy", localStorage.getItem('userId'));  

        const url = `${process.env.REACT_APP_API_URL}/add-product`;

        axios.post(url, formData)
        .then((res)=>{
            console.log(res)
            if (res.data.message) {
                alert(res.data.message);
                navigate("/");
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
        <h2>ADD PRODUCT</h2>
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
        <input type="file" className="form-control" onChange={(e)=>setPimage(e.target.files[0])}></input>
        <button onClick = {handleAPI} className="btn btn-primary mt-3">SUBMIT</button>
      </div>
    </div>
  )
}

export default AddProduct
