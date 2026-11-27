import React from 'react'
import { supabase } from '../lib/supabase-client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';


const vote = async (voteValue, postId, userId) => {
    //function d'affichage de votes(likes) en temps reel
    const {data: existingVote} = await supabase
        .from('votes')
        .select('*')
        .eq('post_id', postId)
        .eq('user_id', userId)
        .maybeSingle()
    
    if (existingVote){
        //like -> 0, like->1
        if(existingVote.vote === voteValue){
            const {} = await supabase
                .from('votes')
                .delete()
                .eq('id', existingVote.id);

                if (error) throw new Error(error.message) 
        } else {
            const {} = await supabase
                .from('votes')
                .update({vote: voteValue})
                .eq('id', existingVote.id);

                if (error) throw new Error(error.message) 
        }
    } else {
        const {error} = await supabase
            .from('votes')
            .insert({post_id: postId, user_id: userId, vote: voteValue});
        if(error) throw new Error(error.message);
    }
};

const fetchVotes = async (postId) => {
     const {data, error} = await supabase
        .from('votes')
        .select('*')
        .eq('post_id', postId)
    
    if(error) throw new Error(error.message);
    return data ;
        
}

//function de comptage  de votes(likes) en temps reel
export const LikeButton = ({postId}) => {

    const {user} = useAuth();

    const queryClient = useQueryClient();

    const {data : votes, isLoading, error } = useQuery({
       queryKey: ['votes', postId],
       queryFn: () => fetchVotes(postId),
       refetchInterval: 500,
    });

    const {mutate} = useMutation({
        mutationFn: (voteValue) => { 
            if (!user) throw new Error('You must be logged in to Vote!');
            return vote(voteValue, postId, user.id)
        },

        //incrementation des likes
        onSuccess: () =>{
             queryClient.invalidateQueries({queryKey: ['votes', postId]})
        }
    });

    if(isLoading) {
       return <div>Loading votes... </div>
    }

    if (error) {
        return <div>Error: {error.message}</div>;
    }


    const likes = votes?.filter((v)=> v.vote === 1).length || 0;
    const dislikes = votes?.filter((v)=> v.vote === -1).length || 0;
    const useVote = votes?.find((v)=> v.user_id === user?.id)?.vote;

  return (
    <div className='flex items-center space-x-4 my-4'>
        <button 
            onClick={() => mutate(1)} 
            className={`px-3 py-1 cursor-pointer rounded transition-color duration-150 ${
                useVote === 1 ? 'bg-green-500 text-white' : 'bg-gray-200 text-black'
            }`}
        >  
            👍{likes}
        </button>
        <button 
            onClick={() => mutate(-1)} 
            className={`px-3 py-1 cursor-pointer rounded transition-color duration-150 ${
                useVote === -1 ? 'bg-red-500 text-white' : 'bg-gray-200 text-black'
            }`}
        > 
            👎{dislikes}
        </button>
    </div>
  )
}
