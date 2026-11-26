import React from 'react'
import { useQuery } from '@tanstack/react-query' 
import { supabase } from '../lib/supabase-client'
import { PostItem } from './PostItem';


const fetchPosts = async () => {
    //function permettant de recuperer les donnees
    const {data, error} = await supabase
        .from('posts')
        .select('*')
        .order('created_at', {ascending: false});

    if(error) throw new Error(error.message);

    return data;
}

export const PostList = () => {
    //affichage des donnees
    const {data, error, isLoading} = useQuery({
        queryKey: ['posts'], 
        queryFn: fetchPosts,
    });

    if(isLoading) {
       return <div>Loading posts... </div>
    }

    if (error) {
        return <div>Error: {error.message}</div>;
    }

    //console.log(data); 

    return (
        <div className='flex flex-wrap gap-6 justify-center'>
            {data?.map((post, key) =>(
                <PostItem post={post} key={key}/>
            ))}
        </div>
    );
}
