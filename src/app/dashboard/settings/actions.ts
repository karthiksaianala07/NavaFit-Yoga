'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function updateProfile(formData: FormData) {
    const supabase = await createClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        throw new Error('Not authenticated')
    }

    const fullName = formData.get('full_name') as string
    const avatarFile = formData.get('avatar') as File

    let avatar_url = undefined

    // Handle Avatar Upload if a file was selected
    if (avatarFile && avatarFile.size > 0) {
        // Simple file extension extraction
        const fileExt = avatarFile.name.split('.').pop()
        const fileName = `${user.id}-${Math.random()}.${fileExt}`
        const filePath = `${user.id}/${fileName}`

        const { error: uploadError } = await supabase.storage
            .from('avatars')
            .upload(filePath, avatarFile, { upsert: true })

        if (uploadError) {
            console.error('Avatar upload error:', uploadError)
            throw new Error('Failed to upload avatar image.')
        }

        // Get the public URL
        const { data: { publicUrl } } = supabase.storage
            .from('avatars')
            .getPublicUrl(filePath)

        avatar_url = publicUrl
    }

    // Update the profile table
    const updateData: { full_name?: string, avatar_url?: string } = {}
    if (fullName) updateData.full_name = fullName
    if (avatar_url) updateData.avatar_url = avatar_url

    if (Object.keys(updateData).length > 0) {
        const { error: updateError } = await supabase
            .from('profiles')
            .update(updateData)
            .eq('id', user.id)

        if (updateError) {
            console.error('Profile update error:', updateError)
            throw new Error('Failed to update user profile.')
        }
    }

    revalidatePath('/dashboard', 'layout')
    redirect('/dashboard/settings?success=true')
}
