import React from 'react'
import categories from './CategoriesList.js'
import './Header.css'
import { useNavigate } from 'react-router-dom'

const Categories = (props) => {

  const navigate = useNavigate();
   
  return (
    <div className='cat-container'>
      
      <div>
        <span className="category pr-3 lobster-two-regular" onClick={()=>navigate('/')}>All Categories</span>
        {categories && categories.length > 0 &&
        categories.map((item, index) => {
            return (
                <span key={index} className='category lobster-two-regular'
                onClick={()=>navigate('/category/' + item)}>{item}</span>
            )
        })}
      </div>
    </div>
  )
}

export default Categories
