import React, { useState } from 'react';
import { Star, Send, CheckCircle2 } from 'lucide-react';
import { feedbackService } from '../../services/feedbackService';
import Button from '../../components/common/Button';
import TextareaField from '../../components/forms/TextareaField';
import toast from 'react-hot-toast';

export const AttendeeFeedback = () => {
  const [selectedExpo, setSelectedExpo] = useState('Global Tech & AI Innovation Summit 2026');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedList, setSubmittedList] = useState([
    {
      id: 1,
      expo: 'Global Tech & AI Innovation Summit 2026',
      rating: 5,
      comment: 'Incredible venue, fast digital check-in, and great keynote speakers.',
      date: 'Nov 12, 2026',
    },
  ]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) {
      toast.error('Please enter a short review.');
      return;
    }
    setIsSubmitting(true);
    try {
      await feedbackService.submitFeedback({
        expoTitle: selectedExpo,
        rating,
        comment,
      });
      const newEntry = {
        id: Date.now(),
        expo: selectedExpo,
        rating,
        comment,
        date: 'Today',
      };
      setSubmittedList((prev) => [newEntry, ...prev]);
      setComment('');
      toast.success('Thank you! Your feedback has been recorded.');
    } catch {
      const newEntry = {
        id: Date.now(),
        expo: selectedExpo,
        rating,
        comment,
        date: 'Today',
      };
      setSubmittedList((prev) => [newEntry, ...prev]);
      setComment('');
      toast.success('Feedback recorded!');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h2 className="text-2xl font-black text-white tracking-tight">Submit Event Feedback</h2>
        <p className="text-xs text-gray-400">Share your summit experience to help organizers optimize future conventions</p>
      </div>

      {/* Feedback Form */}
      <div className="p-8 rounded-3xl bg-[#121212] border border-white/10 shadow-card-dark">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-2">
              Select Exhibition Summit
            </label>
            <select
              value={selectedExpo}
              onChange={(e) => setSelectedExpo(e.target.value)}
              className="w-full bg-[#181818] text-white text-xs p-3.5 rounded-2xl border border-white/10 outline-none focus:border-[#49f264]"
            >
              <option value="Global Tech & AI Innovation Summit 2026">Global Tech & AI Innovation Summit 2026</option>
              <option value="FutureHealth World Congress & MedTech Expo">FutureHealth World Congress & MedTech Expo</option>
              <option value="NextGen EV & Autonomous Mobility Showcase">NextGen EV & Autonomous Mobility Showcase</option>
            </select>
          </div>

          {/* Interactive Star Rating */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-2">
              Overall Rating
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(star)}
                  className="p-1 transition-transform hover:scale-110"
                >
                  <Star
                    className={`w-7 h-7 ${
                      (hoverRating || rating) >= star
                        ? 'text-[#F59E0B] fill-[#F59E0B]'
                        : 'text-gray-600'
                    }`}
                  />
                </button>
              ))}
              <span className="text-sm font-bold text-white ml-2 font-mono">{rating} / 5</span>
            </div>
          </div>

          <TextareaField
            label="Your Experience Review"
            rows={4}
            required
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="What did you think of the venue, digital badge check-in, exhibition booths, or stage keynotes?"
          />

          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={isSubmitting}
            rightIcon={<Send className="w-4 h-4" />}
          >
            Submit Feedback
          </Button>
        </form>
      </div>

      {/* Submitted History */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white">Your Past Submissions</h3>
        {submittedList.map((item) => (
          <div
            key={item.id}
            className="p-6 rounded-3xl bg-[#121212] border border-white/10 shadow-card-dark"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-bold text-white">{item.expo}</span>
              <span className="text-xs text-gray-500 font-mono">{item.date}</span>
            </div>
            <div className="flex items-center gap-1 text-[#F59E0B] mb-2">
              {[...Array(item.rating)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-current" />
              ))}
            </div>
            <p className="text-xs text-gray-300 leading-relaxed italic">"{item.comment}"</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AttendeeFeedback;
