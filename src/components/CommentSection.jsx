import  {  useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase-client';
import { CommentItem } from './CommentItem';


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

export const CommentSection = ({postId}) => {

    const [newCommentText, setNewCommentText] = useState('');
    const {user} = useAuth();
    const queryClient = useQueryClient();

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
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: ['comments', postId]})
        }
    });


    const handleSubmit = (e) => {
        e.preventDefault();
        if (!newCommentText) return;
        mutate({content: newCommentText, parent_comment_id: null});
        setNewCommentText('');
    };

   

    {/* Map of comments - organize replies - return tree*/}
     const buildCommentTree = (flatComments) => {
        const map = new Map();
        const roots = [];

        flatComments.forEach((comment) => {
            map.set(comment.id, { ...comment, children: [] });
        });

        flatComments.forEach((comment) => {
            const node = map.get(comment.id);
            const parent = comment.parent_comment_id
                ? map.get(comment.parent_comment_id)
                : null;

            if (parent) {
                parent.children.push(node);
            } else {
                roots.push(node);
            }
        });

        return roots;
    };

     if(isLoading) {
       return <div>Loading comments... </div>
    }

    if (error) {
        return <div>Error: {error.message}</div>;
    }




    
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
        <div className="space-y-4">
            {commentTree.map((comment, key )=>{
                console.log("Rendering comment:", comment);
                return(
                <CommentItem key={key} comment={comment} postId={postId} /> );
                
})}
            
            
        </div>
    </div>
  )
}
