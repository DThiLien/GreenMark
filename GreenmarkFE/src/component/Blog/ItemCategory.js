import React from 'react';

function ItemCategory(props) {
    
    let handleClickCategory = (code) =>{
        props.handleClickCategory(code)
        
    }
    return (
        <li >
            <button 
                type="button"
                style={{cursor:'pointer', background:'none', border:'none', padding:0, width:'100%', textAlign:'left'}} 
                onClick={() => handleClickCategory(props.data.code)} 
                className={props.data.code === props.activeLinkId ? "d-flex activeCategory": "d-flex"}>
             <p>{props.data.value}</p>
              <p>({props.data.countPost})</p>
               </button>
         </li>
    );
}

export default ItemCategory;