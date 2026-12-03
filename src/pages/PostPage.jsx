import React from 'react'
import { useParams } from 'react-router-dom'
import { PostDetail } from '../components/PostDetail';

export const PostPage = () => {

    const  {id} = useParams();
  return (
    <div className='pt-10'>
       <PostDetail postId={Number(id)}/>
    </div>
  )
}
