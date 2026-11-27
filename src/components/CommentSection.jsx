import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useMutation, useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase-client';


const createComment = async (newComment, postId, userId, author) => {
    if (!userId || !author) {
        throw new Error('You must be logged in to comment...')
    }


    const {error} = await supabase.from('comments').insert({
        post_id: postId,
        content: newComment.content,
        parent_comment_id: newComment.parent_comment_id || null,
        user_id: userId,
        author: author

    });

    if(error) throw new Error(error.message);
};


const fetchComments = async (postId) => {
     const {data, error} = await supabase
        .from('comments')
        .select('*')
        .eq('post_id', postId)
        .order('created_at', {ascending: true});
    
    if(error) throw new Error(error.message);
    return data ;
        
}

export const CommentSection = (postId) => {

    const [newCommentText, setNewCommentText] = useState();
    const {user} = useAuth();

     const {data : comments, isLoading, error } = useQuery({
           queryKey: ['comments', postId],
           queryFn: () => fetchComments(postId),
           refetchInterval: 500,
        });

    const {mutate, isPending, isError} = useMutation({ 
        mutationFn: (newComment) => 
            createComment (
                newComment,
                postId,
                user?.id,
                user?.user_metadata?.user_name
            ),
    });

    if(isLoading) {
       return <div>Loading votes... </div>
    }

    if (error) {
        return <div>Error: {error.message}</div>;
    }

    
    const buildCommentTree = (flatComment) => {};


    const handleSubmit = (e) => {
        e.preventDefault();
        if (!newCommentText) return;
        mutate({content, parent_comment_id});
        setNewCommentText('');
    };

    
        const commentTree = comments ? buildCommentTree(comments) : [];
        
  return (
    <div className='mt-6'>
        <h3 className='text-2xl font-semibold mb-4 text-white'> Comments </h3>

        {/* Create comment section */}
        {user ? (
            <form onSubmit={handleSubmit} className='mb-4'>
                <textarea  
                    rows={3}
                    value={newCommentText}
                    className='w-full border border-white/10 text-white bg-transparent p-2 rounded'
                    placeholder='Write a comment...'
                    onChange={(e) => setNewCommentText(e.target.value)}
                />
                <button
                    type='submit'
                    className='mt-2 bg-purple-500 text-white px-4 py-2 rounded cursor-pointer'
                    disabled={!newCommentText}
                >
                    { isPending ? 'Posting...' : 'Post Comment'}
                </button>

                {isError && (
                    <p className="text-red-500 mt-2">Error posting comment.</p>
                )}
            </form>
        ) : (
            <p className='mb-4 text-gray-600'>You must be logged in to post a comment</p>
        )}


        {/*  comment display section */}
        <div>
            {commentTree}
        </div>
    </div>
  )
}
