import React from 'react'
import Header from './Header'
import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import axios from 'axios'

const Login = () => {

    const navigate = useNavigate();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const handleAPI = () => {

        const url = `${process.env.REACT_APP_API_URL}/login`;
        const data = { username, password };

        axios.post(url,data)
        .then((res) => {
            console.log(res.data);
            if(res.data.message) {
                alert(res.data.message);
                if(res.data.token) {
                    localStorage.setItem('token', res.data.token);
                    localStorage.setItem('userId', res.data.userId);
                    localStorage.setItem('userName', res.data.username);
                    navigate('/');
                }
            }
        })  
        .catch((err) => {
            console.log(err);
        })
    }

  return (
    <div>
     
      <Header/>
      <div className="p-3 m-3">
      <h4>Welcome to Login Page</h4>

      USERNAME
      <input type="text" className="form-control" value={username} onChange={(event) => setUsername(event.target.value)}></input>
      <br></br>
      PASSWORD
      <input type="text" className="form-control" value={password} onChange={(event) => setPassword(event.target.value)}></input>
      <br></br>
      <button className = "btn btn-primary" onClick={handleAPI}>LOGIN</button>
      <Link className="m-3" to="/signup">SIGN UP</Link>
      </div>
    </div>

  )
}

export default Login
