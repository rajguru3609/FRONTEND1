import React from 'react'
import { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import Header from './Header';
import io from 'socket.io-client'

let socket;
const ProductDetail = () => {

    const [product, setProduct] = useState({})
    const [user, setUser] = useState({})
    const [msg, setMsg] = useState("")
    const [msgs, setMsgs] = useState([])
    const p = useParams();

    useEffect(() => {
        socket = io('${process.env.REACT_APP_API_URL}');

        socket.on('connect', () => {
            console.log("Con");
        });
    }, [])
    useEffect(() => {
         const handleGetMsg = (data) => {
          const filtered = data.filter((item) => item.productId === p.productId);
          setMsgs(filtered);
        };

         socket.on('getMsg', handleGetMsg);

    
        return () => {
             socket.off('getMsg', handleGetMsg);
         };
    }, [p.productId]);

    const handleSend = () => {

        

        const data = { username: localStorage.getItem('userName'), msg, productId: p.productId }

        socket.emit('sendMsg', data);
        setMsg('');
    }

    useEffect(() => {

        const url = "${process.env.REACT_APP_API_URL}/get-product/" + p.productId;
     
        axios.get(url)
        .then((res)=>{
            if(res.data.product){
                setProduct(res.data.product);
                
            }
        })
        .catch((err)=>{
            alert('Server err');
        })

    }, [])

    const handleContact = (addedBy) => {
        const url = "${process.env.REACT_APP_API_URL}/get-user/" + addedBy;
     
        axios.get(url)
        .then((res)=>{
            if(res.data.user){
                setUser(res.data.user);
            }
        })
        .catch((err)=>{
            alert('Server err');
        })
    }
    
    
return (
    <div>
      <Header/>
        <div >
            {product && <div className="d-flex justify-content-center flex-wrap">
            <div style = {{backgroundColor: 'white', borderRadius: '10px', textAlign: 'center', marginRight: '100px'}}>
                 <img height="350px" src={"${process.env.REACT_APP_API_URL}/" + product.pimage} style ={{paddingTop: '10px'}} ></img>
                 <h6 className="edu-nsw-act-cursive-1">Product Details: </h6>
                 
            
                <h3 className="m-2 price-text">₹{product.price}/-</h3>
                <p className="m-2">{product.pname} | {product.category}</p>
                <p className="m-2 text-success">{product.pdesc}</p>

                {product.addedBy && <button onClick={() => handleContact(product.addedBy)}>SHOW CONTACT DETAILS</button>}
                {user && <div>
                        <h4>{user.username}</h4>
                        <h4>{user.email}</h4>
                        <h4>{user.mobile}</h4>
                    </div>}
            </div>
                <div style = {{width: "30%", backgroundColor: 'white', borderRadius: '10px'}}>
                    <p className='jersey-10-regular' style = {{fontSize: "40px", paddingLeft: '40%'}}>REVIEWS</p>
                    {   msgs && msgs.length > 0 &&
                        msgs.map((item, index) => {
                            if(item.username === localStorage.getItem('userName')) {
                                return (
                                    <p style={{marginLeft: '100px', backgroundColor: '#001333', color: 'white', borderRadius: '5px'}} key = {index}>{item.username} : { item.msg }</p>
                                    
                                )
                            }
                            if(item.username !== localStorage.getItem('userName')) {
                                return (
                                    <p style={{marginRight: '100px', backgroundColor: '#A0A7B3', borderRadius: '5px'}} key = {index}>{item.username} : { item.msg }</p>
                                    
                                )
                            }
                        })
                    }
                    <input value={msg} type='text' className='form-control' onChange={(e) => setMsg(e.target.value)}></input>
                    <button onClick = {handleSend} className = "btn btn-primary" style = {{ position: 'absolute', right: '32%'}}>SEND</button>
                </div>
        </div>}
       </div>
      
      
    </div>
  )
}

export default ProductDetail
