import { useEffect, useState } from "react"
import { supabase } from "../supabase"
import "./Profile.css"

function Profile() {
  const [profile, setProfile] = useState(null)
  const [email, setEmail] = useState("")
  const [name, setName] = useState("")
  const [institution, setInstitution] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [avatarFile, setAvatarFile] = useState(null)
  const [message, setMessage] = useState("")

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser()

    setEmail(user?.email || "")

    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single()

    setProfile(data)
    setName(data?.name || "")
    setInstitution(data?.institution || "")
  }

  const updateProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser()

    await supabase
      .from("profiles")
      .update({ name, institution })
      .eq("id", user.id)

    setMessage("Profile updated successfully")
    setTimeout(() => setMessage(""), 3000)
    loadProfile()
  }

  const changePassword = async () => {
    const { error } = await supabase.auth.updateUser({
      password: newPassword
    })

    if (!error) {
      setMessage("Password updated successfully")
      setNewPassword("")
      setTimeout(() => setMessage(""), 3000)
    }
  }

  const uploadAvatar = async () => {
    if (!avatarFile) return

    const { data: { user } } = await supabase.auth.getUser()

    const fileExt = avatarFile.name.split(".").pop()
    const fileName = `${user.id}.${fileExt}`

    await supabase.storage
      .from("avatars")
      .upload(fileName, avatarFile, { upsert: true })

    const { data } = supabase.storage
      .from("avatars")
      .getPublicUrl(fileName)

    await supabase
      .from("profiles")
      .update({ avatar_url: data.publicUrl })
      .eq("id", user.id)

    setMessage("Profile picture updated")
    setTimeout(() => setMessage(""), 3000)
    loadProfile()
  }

  return (
    <div className="profile-page">

      <h2 className="profile-title">Profile</h2>

      <div className="profile-container">

        {/* Avatar Section */}
        <div className="avatar-section">
          <img
  src={
    profile?.avatar_url ||
    "https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
  }
  alt="avatar"
  className="avatar-img"
/>

          <input
            type="file"
            onChange={(e) => setAvatarFile(e.target.files[0])}
          />

          <button onClick={uploadAvatar}>
            Upload Picture
          </button>
        </div>

        {/* Info Section */}
        <div className="info-section">

          <div className="info-block">
            <label>Email</label>
            <input type="text" value={email} disabled />
          </div>

          <div className="info-block">
            <label>Role</label>
            <input type="text" value={profile?.role || ""} disabled />
          </div>

          {profile?.teacher_code && (
            <div className="info-block">
              <label>Teacher Code</label>
              <input type="text" value={profile.teacher_code} disabled />
            </div>
          )}

        </div>

      </div>

      {/* Edit Profile */}
      <div className="profile-form">
        <h3>Edit Profile</h3>

        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name"
        />

        <input
          type="text"
          value={institution}
          onChange={(e) => setInstitution(e.target.value)}
          placeholder="Institution"
        />

        <button onClick={updateProfile}>
          Update Profile
        </button>
      </div>

      {/* Change Password */}
      <div className="profile-form">
        <h3>Change Password</h3>

        <input
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="New Password"
        />

        <button onClick={changePassword}>
          Change Password
        </button>
      </div>

      {message && <div className="success-msg">{message}</div>}

    </div>
  )
}

export default Profile