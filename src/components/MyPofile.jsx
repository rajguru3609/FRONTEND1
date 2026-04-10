import React from 'react'
import Header from './Header'
import { useEffect, useState } from 'react'
import axios from 'axios'

const MyPofile = () => {

    const [user, setUser] = useState({});

    useEffect(() => {
        const userId = localStorage.getItem('userId')
        const url = `${process.env.REACT_APP_API_URL}/my-profile/` + userId;

        axios.get(url)
        .then((res) => {
            if(res.data.user) {
                setUser(res.data.user)
            }
        })
        .catch((err) => {
            alert('server err');
        })

    }, [])


  return (
    <div>
    <Header/>
      <div  className='p-3 m-3'>
      <h3 className="text-center mt-2">USER PROFILE</h3>

      <table className='table table-dark'>
        <thead>
            <tr>
                <td>USERNAME</td>
                <td>EMAIL ID</td>
                <td>Mobile</td>
            </tr>   
        </thead>
        
        <tbody>
            <tr>
                <td>{user.username}</td>
                <td>{user.email}</td>
                <td>{user.mobile}</td>
            </tr> 
        </tbody>
            
      </table>
      </div>
      
    </div>
  )
}

export default MyPofile
