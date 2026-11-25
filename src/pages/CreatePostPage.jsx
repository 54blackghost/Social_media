import React from 'react'
import { CreatePost } from '../components/CreatePost'

export const CreatePostPage = () => {
  return (
    <div className='pt-20'>
       <h2 className='text-6xl font-blod mb-6 text-center bg-linear-to-r 
       from-purple-500 to-pink bg-clip-text text-transparent'> Create New Post</h2>
       <CreatePost/>
    </div>
  )
}
