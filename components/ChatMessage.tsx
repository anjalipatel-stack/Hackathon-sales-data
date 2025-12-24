
import React from 'react';
import { Message, MessageType, ConfidenceLevel } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === 'user';
  
  const getTypeColor = (type?: MessageType) => {
    switch (type) {
      case MessageType.POLICY: return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case MessageType.DATA: return 'bg-indigo-50 text-indigo-700 border-indigo-100';
      case MessageType.SYSTEM: return 'bg-blue-50 text-blue-700 border-blue-100';
      default: return 'bg-gray-50 text-gray-700 border-gray-100';
    }
  };

  const getConfidenceIcon = (level?: ConfidenceLevel) => {
    switch (level) {
      case ConfidenceLevel.COMPLETE: return <i className="fa-solid fa-circle-check text-emerald-500"></i>;
      case ConfidenceLevel.PARTIAL: return <i className="fa-solid fa-circle-info text-amber-500"></i>;
      case ConfidenceLevel.CLARIFICATION: return <i className="fa-solid fa-triangle-exclamation text-red-400"></i>;
      default: return null;
    }
  };

  return (
    <div className={`flex w-full mb-8 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex w-full max-w-[90%] sm:max-w-[80%] ${isUser ? 'flex-row-reverse' : 'flex-row'} gap-4`}>
        {/* Avatar */}
        <div className={`flex-shrink-0 h-10 w-10 rounded-xl flex items-center justify-center border shadow-sm ${
          isUser ? 'bg-white border-gray-200' : 'bg-blue-600 border-blue-500'
        }`}>
          <i className={`fa-solid ${isUser ? 'fa-user text-gray-400 text-sm' : 'fa-bolt text-white text-lg'}`}></i>
        </div>
        
        {/* Content Bubble */}
        <div className={`flex flex-col flex-grow ${isUser ? 'items-end' : 'items-start'}`}>
          <div className={`relative px-5 py-4 rounded-2xl shadow-sm border ${
            isUser 
              ? 'bg-gray-900 text-white border-gray-800 rounded-tr-none' 
              : 'bg-white text-gray-800 border-gray-100 rounded-tl-none'
          }`}>
            
            {!isUser && message.type && message.type !== MessageType.SYSTEM && (
              <div className="flex items-center mb-3">
                <span className={`text-[9px] uppercase font-black px-2 py-0.5 rounded-md border tracking-widest ${getTypeColor(message.type)}`}>
                  {message.type}
                </span>
              </div>
            )}

            <div className={`text-sm leading-relaxed whitespace-pre-wrap ${isUser ? 'font-medium' : 'text-gray-700'}`}>
              {message.content}
            </div>

            {!isUser && message.explanation && (
              <div className="mt-4 pt-4 border-t border-gray-50 text-[13px] leading-relaxed text-gray-500">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Business Logic</span>
                </div>
                {message.explanation}
              </div>
            )}

            {!isUser && message.chartData && message.chartData.length > 0 && (
              <div className="mt-5 w-full h-48 bg-gray-50/50 border border-gray-100 rounded-xl p-3">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={message.chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                    <XAxis 
                      dataKey="name" 
                      tick={{fontSize: 9, fill: '#9ca3af', fontWeight: 600}} 
                      axisLine={false} 
                      tickLine={false} 
                    />
                    <YAxis 
                      tick={{fontSize: 9, fill: '#9ca3af', fontWeight: 600}} 
                      axisLine={false} 
                      tickLine={false} 
                    />
                    <Tooltip 
                      cursor={{fill: '#f9fafb'}}
                      contentStyle={{ fontSize: '11px', borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '8px 12px' }}
                    />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                      {message.chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#2563eb' : '#3b82f6'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Footer Metadata */}
          {!isUser && (
            <div className="flex flex-wrap items-center mt-2.5 px-1 gap-x-4">
              {message.reference && (
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-tight">
                  <i className="fa-solid fa-bookmark text-[9px] mr-1 opacity-50"></i>
                  {message.reference}
                </span>
              )}
              {message.confidence && (
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-tight flex items-center gap-1.5">
                  {getConfidenceIcon(message.confidence)}
                  {message.confidence}
                </span>
              )}
              <span className="text-[10px] text-gray-300 font-medium ml-auto">
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          )}
          
          {isUser && (
            <span className="text-[10px] text-gray-400 mt-2 px-1 font-medium">
              {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
