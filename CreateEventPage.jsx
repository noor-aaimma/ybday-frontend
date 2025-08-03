
import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import Confetti from 'react-confetti';
import { useWindowSize } from '@react-hook/window-size';
import {
  FiUploadCloud,
  FiFileText,
  FiUser,
  FiCalendar,
  FiUsers,
  FiArrowLeft,
  FiCopy,
  FiMusic,
  FiLock,
  FiEye,
  FiEyeOff,
} from 'react-icons/fi';
const generateInitialImageBlob = (initial) => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const size = 256;
    canvas.width = size;
    canvas.height = size;

    const ctx = canvas.getContext('2d');

    // Fixed theme colors
    ctx.fillStyle = '#F5F5F5'; // white background
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = '#EF4444'; // red text
    ctx.font = 'bold 120px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(initial, size / 2, size / 2);

    canvas.toBlob((blob) => {
      resolve(blob);
    }, 'image/png');
  });
};



const CreateEventPage = () => {
  const [coverImage, setCoverImage] = useState(null);
  const [eventTitle, setEventTitle] = useState('');
  const [name, setName] = useState('');
  const [dateTime, setDateTime] = useState('');
  const [guestLimit, setGuestLimit] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [createdPassword, setCreatedPassword] = useState('');
  const [musicInput, setMusicInput] = useState('');
  const [videoId, setVideoId] = useState('');
  const [videoTitle, setVideoTitle] = useState('');
  const [videoResults, setVideoResults] = useState([]);
  const [errors, setErrors] = useState({});
  const [showPreview, setShowPreview] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [eventURL, setEventURL] = useState('');
  const [showLinkPopup, setShowLinkPopup] = useState(false);
  const [dropdownVisible, setDropdownVisible] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const dropdownRef = useRef(null);
  const [width, height] = useWindowSize();


  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownVisible(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const validate = () => {
    const errs = {};
    if (!eventTitle.trim()) errs.eventTitle = 'Event title is required';
    if (!name.trim()) errs.name = "Birthday person’s name is required";
    if (!dateTime) errs.dateTime = 'Date & time is required';
    if (!guestLimit || guestLimit <= 0) errs.guestLimit = 'Guest limit must be positive';
    return errs;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setShowPreview(true);
  };

  const searchYouTube = async (query) => {
    if (!query.trim()) return;
    try {
      const res = await axios.get(
        `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=10&q=${encodeURIComponent(
          query
        )}&key=${import.meta.env.VITE_YOUTUBE_API_KEY}`
      );
      setVideoResults(res.data.items || []);
      setDropdownVisible(true);
    } catch (err) {
      console.error(err);
    }
  };

  const confirmSubmit = async () => {
    setSubmitting(true);
    const formData = new FormData();
    if (coverImage) {
      formData.append('coverImage', coverImage);
    } else if (name.trim()) {
      const initial = name.trim().charAt(0).toUpperCase();

      // 👇 Generate image using canvas
      const blob = await generateInitialImageBlob(initial);


      // 👇 Create a File object from the Blob
      const file = new File([blob], `${initial}.png`, { type: 'image/png' });

      // 👇 Append the image as coverImage
      formData.append('coverImage', file);
    }

    formData.append('eventTitle', eventTitle);
    formData.append('name', name);
    formData.append('dateTime', dateTime);
    formData.append('guestLimit', guestLimit);
    if (password) formData.append('password', password);
    if (videoId) formData.append('musicLink', `https://youtu.be/${videoId}`);

    try {
      const res = await axios.post('http://localhost:5000/api/events', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (res.data?.eventLink) {
        const fullURL = `${window.location.origin}${res.data.eventLink}`;
        setEventURL(fullURL);
        setCreatedPassword(password);
        setShowLinkPopup(true);
        setShowPreview(false);
        setShowConfetti(true);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to create event.');
    } finally {
      setSubmitting(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(eventURL);
    alert('Copied to clipboard!');
  };

  const resetForm = () => {
    setCoverImage(null);
    setEventTitle('');
    setName('');
    setDateTime('');
    setGuestLimit('');
    setPassword('');
    setCreatedPassword('');
    setMusicInput('');
    setVideoId('');
    setVideoTitle('');
    setVideoResults([]);
    setErrors({});
    setShowLinkPopup(false);
    setShowConfetti(false);
    setShowPassword(false);
  };

  return (
    <>
      <button onClick={() => window.history.back()} className="absolute top-4 left-4 z-20 flex items-center text-gray-700 hover:text-red-600 font-nav">
        <FiArrowLeft className="h-5 w-5 mr-1 text-red-400" /> Back
      </button>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="relative min-h-screen bg-gray-100 flex flex-col items-center p-4 font-serif">
        {/* HEADER */}
        <div className="absolute top-6 flex justify-center w-full">
          <img src="https://i.postimg.cc/m2bg467B/ybday-web-full-header-logo-png.png" alt="Logo" className="h-16 object-contain" />
        </div>

        <div className="mt-24 w-full max-w-lg bg-white rounded-xl shadow-lg p-6 font-body">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
            Create Your <span className="text-red-400">Event</span>
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* IMAGE */}
            <div className="flex flex-col items-center text-red-400 font-body">
              <label className="relative flex flex-col items-center justify-center w-32 h-32 border-2 border-dashed border-red-400 rounded-full cursor-pointer hover:border-red-500">
                {coverImage ? (
                  <img src={URL.createObjectURL(coverImage)} alt="Cover preview" className="w-full h-full object-cover rounded-full" />
                ) : name.trim() ? (
                  <span
                    className="w-full h-full flex items-center justify-center text-3xl font-semibold rounded-full text-red-500"
                    style={{ backgroundColor: '#F5F5F5' }}
                  >
                    {name.trim().charAt(0).toUpperCase()}
                  </span>



                ) : (
                  <>
                    <FiUploadCloud className="h-8 w-8 mb-2" />
                    <span className="text-sm text-gray-700">Upload Image</span>
                  </>
                )}
                <input type="file" accept="image/*" className="absolute inset-0 w-full h-full opacity-0" onChange={(e) => setCoverImage(e.target.files[0])} />
              </label>
            </div>

            {/* TEXT FIELDS */}
            <Field label="Event Title " icon={<FiFileText className="text-red-400" />} value={eventTitle} setValue={setEventTitle} error={errors.eventTitle} />
            <Field label="Name " icon={<FiUser className="text-red-400" />} value={name} setValue={setName} error={errors.name} />
            <Field label="Date & Time " icon={<FiCalendar className="text-red-400" />} type="datetime-local" value={dateTime} setValue={setDateTime} error={errors.dateTime} />
            <Field label="Guest Limit " icon={<FiUsers className="text-red-400" />} type="number" value={guestLimit} setValue={setGuestLimit} error={errors.guestLimit} />

            {/* PASSWORD */}
            <div>
              <label className="flex items-center text-gray-700 mb-1 font-body">
                <FiLock className="text-red-400" />
                <span className="ml-2">Event Password (Optional)</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full border p-2 rounded-md pr-10 ${!password && errors.password
                    ? 'placeholder-red-400 border-red-400 font-body'
                    : 'placeholder-gray-400 font-body'
                    }`}
                  placeholder={!password && errors.password ? errors.password : 'Set a password for guests'}
                />
                <span
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 cursor-pointer text-red-400"
                >
                  {showPassword ? <FiEyeOff /> : <FiEye />}
                </span>
              </div>
            </div>


            {/* MUSIC SEARCH */}
            <div className="relative" ref={dropdownRef}>
              <label className="flex items-center text-gray-700 mb-1 font-body">
                <FiMusic className="h-5 w-5 text-red-400 mr-2" />
                Search Music
              </label>
              <input type="text" value={musicInput} onChange={(e) => { setMusicInput(e.target.value); searchYouTube(e.target.value); }} onFocus={() => { if (musicInput.trim()) setDropdownVisible(true); }} className="w-full border p-2 rounded-md font-body" placeholder="Type song name..." />
              {videoId && videoTitle && <p className="mt-2 text-sm text-gray-700  font-body">Selected: <span className="font-medium">{videoTitle}</span></p>}
              {dropdownVisible && videoResults.length > 0 && (
                <ul className="absolute z-50 bg-white border w-full mt-1 rounded shadow-lg max-h-60 overflow-y-auto">
                  {videoResults.map((video) => (
                    <li key={video.id.videoId} onClick={() => { setVideoId(video.id.videoId); setVideoTitle(video.snippet.title); setDropdownVisible(false); }} className="flex items-center p-2 hover:bg-gray-100 cursor-pointer">
                      <img src={video.snippet.thumbnails.default.url} alt="thumb" className="w-10 h-10 rounded mr-3" />
                      <span className="text-sm">{video.snippet.title}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <button type="submit" className="w-full bg-red-400 text-white py-3 rounded-md hover:bg-red-500 transition font-body">Host Event</button>
            {/* Footer Branding */}
            <footer className="mt-10 text-center text-sm text-gray-400">
              Made with <span className="text-red-400">❤️</span> by <strong>YBDAY</strong>
            </footer>

          </form>
        </div>
      </motion.div>

      {showPreview && (
        <PreviewModal
          coverImage={coverImage}
          eventTitle={eventTitle}
          name={name}
          dateTime={dateTime}
          guestLimit={guestLimit}
          videoId={videoId}
          onEdit={() => setShowPreview(false)}
          onConfirm={confirmSubmit}
          submitting={submitting}
        />
      )}

      {showLinkPopup && (
        <EventLinkPopup eventURL={eventURL} password={createdPassword} copyToClipboard={copyToClipboard} resetForm={resetForm} />
      )}

      {showConfetti && <Confetti width={width} height={height} numberOfPieces={300} />}
    </>
  );
};

const Field = ({ label, icon, type = 'text', value, setValue, error }) => {
  const showError = !value && error;

  return (
    <div>
      <label className="flex items-center text-gray-700 mb-1">
        {icon}
        <span className="ml-2">{label}</span>
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className={`w-full border p-2 rounded-md ${showError ? 'placeholder-red-400 border-red-400' : 'placeholder-gray-400'
          }`}
        placeholder={showError ? error : `Enter ${label.toLowerCase()}`}
      />
    </div>
  );
};


const PreviewModal = ({ coverImage, eventTitle, name, dateTime, guestLimit, videoId, onEdit, onConfirm, submitting }) => (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-40">
    <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6">
      <h3 className="text-xl font-semibold mb-4">Event Details</h3>
      <div className="space-y-3 mb-4">
        <div className="flex justify-center">
          {coverImage ? (
            <img src={URL.createObjectURL(coverImage)} alt="preview" className="w-24 h-24 object-cover rounded-full" />
          ) : name.trim() ? (
            <div className="w-24 h-24 rounded-full flex items-center justify-center text-red-500 text-4xl font-bold" style={{ backgroundColor: '#F5F5F5' }}>

              {name.trim().charAt(0).toUpperCase()}
            </div>
          ) : null}
        </div>
        <p><strong>Title:</strong> {eventTitle}</p>
        <p><strong>Name:</strong> {name}</p>
        <p><strong>Date & Time:</strong> {new Date(dateTime).toLocaleString()}</p>
        <p><strong>Guest limit:</strong> {guestLimit}</p>
        {videoId && (
          <iframe className="w-full h-32 rounded" src={`https://www.youtube.com/embed/${videoId}`} frameBorder="0" allow="autoplay; encrypted-media" allowFullScreen title="music preview" />
        )}
      </div>
      <div className="flex justify-end space-x-3">
        <button onClick={onEdit} className="px-4 py-2 border rounded hover:bg-gray-100">Edit</button>
        <button onClick={onConfirm} disabled={submitting} className="px-4 py-2 bg-red-400 text-white rounded hover:bg-red-500 disabled:opacity-50">
          {submitting ? 'Submitting...' : 'Confirm'}
        </button>
      </div>
    </div>
  </div>
);

const EventLinkPopup = ({ eventURL, password, copyToClipboard, resetForm }) => {
  const copyPassword = () => {
    navigator.clipboard.writeText(password);
    alert('Password copied to clipboard!');
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg max-w-md w-full">
        <h2 className="text-lg font-semibold mb-4">🎉 Event Created Successfully!</h2>
        <p className="mb-2">Share this link with your guests:</p>
        <div className="flex items-center border rounded p-2 bg-gray-50">
          <span className="truncate">{eventURL}</span>
          <button onClick={copyToClipboard} className="ml-2 text-red-500 hover:text-red-600" title="Copy Link">
            <FiCopy className="h-5 w-5" />
          </button>
        </div>
        {password && (
          <>
            <p className="mt-4 mb-2">Password for this event:</p>
            <div className="flex items-center border rounded p-2 bg-gray-50">
              <span className="truncate">{password}</span>
              <button onClick={copyPassword} className="ml-2 text-red-500 hover:text-red-600" title="Copy Password">
                <FiCopy className="h-5 w-5" />
              </button>
            </div>
          </>
        )}
        <button onClick={resetForm} className="mt-6 w-full bg-red-400 text-white py-2 rounded hover:bg-red-500">Done</button>
      </div>
    </div>
  );
};

export default CreateEventPage;
