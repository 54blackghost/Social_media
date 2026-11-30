import React from 'react'
import { supabase } from '../lib/supabase-client';
import { useQuery } from '@tanstack/react-query';
import { LikeButton } from './LikeButton';
import { CommentSection } from './CommentSection';


const fetchPostById = async (id ) => {
    //function permettant de recuperer les donnees
    const {data, error} = await supabase
        .from('posts')
        .select('*')
        .eq('id',id)
        .single();

    if(error) throw new Error(error.message);

    return data;
}



export const PostDetail = ({postId}) => {

     //affichage des donnees
        const {data, error, isLoading} = useQuery({
            queryKey: ['post', postId], 
            queryFn: () => fetchPostById(postId),
        });

        if(isLoading) {
            return <div>Loading posts... </div>
        }

        if (error) {
            return <div>Error: {error.message}</div>;
        }

  return (
    <div className='pt-10'>
        <h2 className='text-6xl font-bold mb-6 text-center bg-linear-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent'>{data?.title}</h2>
        <img 
            src={data?.image_url} 
            alt={data?.title} 
            className='mt-4 rounded object-cover w-full h-64'
        />
        <p className='text-gray-400'>{data?.content}</p>
        <p className='text-gray-500'>
            Posted on: {data?.created_at ? new Date(data.created_at).toLocaleDateString() : ''}
        </p>

        <LikeButton postId={postId}/>
        <CommentSection postId={postId}/>
    </div>
  )
}
