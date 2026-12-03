import React, { useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase-client';
import { useAuth } from '../context/AuthContext';
import { fetchCommunities } from './CommunityList';


//recuperations des donnees
const createPost = async (posts, imageFile) => {

    const filePath = `${posts.title}-${Date.now()}-${imageFile.name}`

    const {error: uploadError} = await supabase.storage
        .from('post-images')
        .upload(filePath, imageFile )

    if(uploadError) throw new Error(uploadError.message);

    const {data: publicURLData} = supabase.storage
        .from('post-images')
        .getPublicUrl(filePath) 

    const {data, error} = await supabase.
        from('posts')
        .insert({...posts, image_url: publicURLData.publicUrl});


    if(error) throw new Error(error.message);


    return data;
};

 

export const CreatePost = () => {
    const [title, setTitle] = useState('');
    const [content, setContent ] = useState('');
    const [communityId, setCommunityId] = useState(null);
    const [selectedFile, setSelectedFile ] = useState(null);


    const {user} = useAuth();


    const { data: communities } = useQuery({
    queryKey: ["communities"],
    queryFn: fetchCommunities,
  });

    //creation des posts
    const {mutate, isPending, isError} = useMutation({
        mutationFn: (data) => createPost(data.posts, data.imageFile),
        onSuccess: () => {
            //reinitialiser le formulaire apres la publication
            setTitle('');
            setContent('');
            setSelectedFile(null);
        },
        
    });


    const handleSubmit = (event) => {
        event.preventDefault();
        mutate({
            posts: {
                title, 
                content, 
                avatar_url:user?.user_metadata.avatar_url || null,
                community_id: communityId,
            }, 
            imageFile: selectedFile
        });  
    };


    const handleCommunityChange = (e) => {
        const value = e.target.value;
        setCommunityId(value ? Number(value) : null);
   };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            // File handling can be added here.
            setSelectedFile(e.target.files[0 ])
        }
    };


  return (
        <form onSubmit={handleSubmit} className='max-w-2xl mx-auto space-y-4'>
            {""}
            <div>
                {""}
                <label htmlFor='title' className='block text-white  mb-2 font-medium'>Title</label>
                <input 
                    className='w-full text-white  border border-white/10 bg-transparent p-2 rounded'
                    type='text' 
                    id='title' 
                    required
                    onChange={(event) => setTitle(event.target.value)}
                />
            </div>
            <div>
                {""}
                <label htmlFor='content' className='block text-white  mb-2 font-medium'>Content</label>
                <textarea  
                    className='w-full text-white  border border-white/10 bg-transparent p-2 rounded'
                    id='content' 
                    required 
                    rows={5}
                    onChange={(event) => setContent(event.target.value)}
                />
            </div>

            <div>
                <label htmlFor='community' className='block text-white  mb-2 font-medium'>Select Community</label>
                <select id="community" className='text-white' onChange={handleCommunityChange}>
                <option value={""} > -- Choose a Community -- </option>
                {communities?.map((community, key) => (
                    <option className='text-white' key={key} value={community.id}>
                    {community.name}
                    </option>
                ))}
                </select>
            </div>


            <div>
                {""}
                <label htmlFor='image' className='block text-white  mb-2 font-medium'>Upload Image</label>
                <input 
                    className='w-full border text-white  border-white/10 bg-transparent p-2 rounded'
                    id='image'
                    type='file' 
                    required 
                    accept='image/*'
                    onChange={handleFileChange}
                />
            </div>

            <button 
                type='submit ' 
                className='bg-purple-500 text-white px-4 py-2 rounded cursor-pointer'
            >
                {isPending ?  'Creating...' : 'Create Post'}
            </button>

            {isError && <p className='text-red-500'> Error creating post.</p>}
        </form>
  )
}
 