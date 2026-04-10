import React from 'react'
import Header from './Header'
import { Link } from 'react-router-dom'
import { useState } from 'react'
import axios from 'axios'

const Signup = () => {

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [mobile, setMobile] = useState("");
    const [email, setEmail] = useState("");

    const handleAPI = () => {

        const url = `${process.env.REACT_APP_API_URL}/signup`;
        const data = { username, password, mobile, email };

        axios.post(url,data)
        .then((res) => {
            console.log(res.data);
            if(res.data.message) {
                alert(res.data.message);
            }
        })  
        .catch((err) => {
            console.log(err);
        })
    }

  return (
    <div>
      <Header/>
      <div  className='p-3 m-3'>
      <h4>Welcome to Signup Page</h4>

      USERNAME
      <input type="text" className= "form-control" value={username} onChange={(event) => setUsername(event.target.value)}></input>
      <br></br>
      MOBILE
      <input type="text" className= "form-control" value={mobile} onChange={(event) => setMobile(event.target.value)}></input>
      <br></br>
      EMAIL
      <input type="text" className= "form-control" value={email} onChange={(event) => setEmail(event.target.value)}></input>
      <br></br>
      PASSWORD
      <input type="text" className= "form-control" value={password} onChange={(event) => setPassword(event.target.value)}></input>
      <br></br>
      <button onClick={handleAPI} className= 'btn btn-primary'>SIGN UP</button>
      <Link className="m-3" to="/login">LOGIN</Link>
    </div>
    </div>
  )
}

export default Signup