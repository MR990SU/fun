'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Video, Profile } from '@/types'
import { useParams } from 'next/navigation'

export default function ProfilePage() {
  const params = useParams()
  const id = params.id === 'me' ? null : params.id
  
  const [profile, setProfile] = useState<Profile | null>(null)
  const [videos, setVideos] = useState<Video[]>([])
  const supabase = createClient()

  useEffect(() => {
    const loadData = async () => {
      let userId = id

      if (!userId) {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return
        userId = user.id
      }

      // Fetch Profile
      const { data: profileData } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single()
      
      setProfile(profileData)

      // Fetch Videos
      const { data: videoData } = await supabase
        .from('videos')
        .select('*, users(*)')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
      
      setVideos(videoData || [])
    }
    loadData()
  }, [id])

  if (!profile) return <div className="p-4 text-white">Loading...</div>

  return (
    <div className="min-h-screen bg-black text-white pb-20 overflow-y-auto">
      <div className="pt-10 flex flex-col items-center">
        <div className="w-24 h-24 bg-gray-700 rounded-full mb-4 overflow-hidden">
            {/* Add Image component here if avatar_url exists */}
        </div>
        <h2 className="text-xl font-bold">@{profile.username}</h2>
        <p className="text-gray-400 mt-2">{profile.bio || 'No bio yet'}</p>
        
        <div className="flex gap-8 mt-6">
            <div className="text-center"><span className="font-bold">0</span> <span className="text-xs text-gray-500">Following</span></div>
            <div className="text-center"><span className="font-bold">0</span> <span className="text-xs text-gray-500">Followers</span></div>
            <div className="text-center"><span className="font-bold">0</span> <span className="text-xs text-gray-500">Likes</span></div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-0.5 mt-8">
        {videos.map((video) => (
          <div key={video.id} className="aspect-[3/4] bg-gray-900 relative">
            <video 
                src={video.video_url} 
                className="w-full h-full object-cover" 
            />
            <div className="absolute bottom-1 left-1 text-xs font-bold flex items-center gap-1">
                ❤️ {video.likes_count}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}