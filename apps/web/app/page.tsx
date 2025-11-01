'use client'

import { useState, useRef, useEffect } from 'react';
import { useSocket } from "../context/SocketProvider";

interface Message {
  id: string;
  content: string;
  timestamp: Date;
  author: string;
  avatar?: string;
}

function getRandomColor() {
  const colors = ['#5865f2', '#57f287', '#fee75c', '#ed4245', '#eb459e', '#faa61a', '#fff'];
  return colors[Math.floor(Math.random() * colors.length)];
}

function getInitials(name: string) {
  return name.substring(0, 2).toUpperCase();
}

export default function Page() {
  const { sendMessage, messages } = useSocket();
  const [message, setMessage] = useState('');
  const [userId] = useState(() => `user-${Math.random().toString(36).substr(2, 9)}`);
  const [userColor] = useState(() => getRandomColor());
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const messageList: Message[] = messages.map((msg, index) => ({
    id: `msg-${index}`,
    content: msg,
    timestamp: new Date(),
    author: msg.startsWith('Message received: ') ? 'Other User' : 'You',
    avatar: undefined
  }));

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim()) {
      sendMessage(message);
      setMessage('');
      inputRef.current?.focus();
    }
  };

  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }).format(date);
  };

  return (
    <div style={{
      display: 'flex',
      height: '100vh',
      width: '100vw',
      overflow: 'hidden',
      fontFamily: 'Whitney, "Helvetica Neue", Helvetica, Arial, sans-serif'
    }}>
      {/* Sidebar */}
      <div style={{
        width: '240px',
        backgroundColor: '#2f3136',
        display: 'flex',
        flexDirection: 'column',
        borderRight: '1px solid #202225'
      }}>
        <div style={{
          height: '48px',
          backgroundColor: '#232428',
          display: 'flex',
          alignItems: 'center',
          padding: '0 16px',
          borderBottom: '1px solid #202225',
          fontSize: '16px',
          fontWeight: 600,
          color: '#fff'
        }}>
          Real-time Chat
        </div>
        
        <div style={{
          flex: 1,
          padding: '16px 8px',
          overflowY: 'auto'
        }}>
          <div style={{
            color: '#8e9297',
            fontSize: '12px',
            fontWeight: 600,
            textTransform: 'uppercase',
            padding: '0 8px 8px',
            letterSpacing: '0.02em'
          }}>
            Channels
          </div>
          <div style={{
            padding: '6px 8px',
            borderRadius: '4px',
            backgroundColor: '#5865f2',
            color: '#fff',
            fontSize: '16px',
            fontWeight: 500,
            cursor: 'pointer',
            marginBottom: '4px'
          }}>
            # general
          </div>
        </div>

        <div style={{
          height: '52px',
          backgroundColor: '#292b2f',
          padding: '8px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            backgroundColor: userColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontSize: '14px',
            fontWeight: 500,
            flexShrink: 0
          }}>
            {getInitials('You')}
          </div>
          <div style={{
            flex: 1,
            minWidth: 0
          }}>
            <div style={{
              fontSize: '14px',
              fontWeight: 600,
              color: '#fff',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}>
              You
            </div>
            <div style={{
              fontSize: '12px',
              color: '#b9bbbe',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}>
              Online
            </div>
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#36393f'
      }}>
        {/* Chat Header */}
        <div style={{
          height: '48px',
          backgroundColor: '#36393f',
          borderBottom: '1px solid rgba(4,4,5,0.2)',
          display: 'flex',
          alignItems: 'center',
          padding: '0 16px',
          boxShadow: '0 1px 0 rgba(4,4,5,0.2), 0 1.5px 0 rgba(6,6,7,0.05), 0 2px 0 rgba(4,4,5,0.05)'
        }}>
          <div style={{
            fontSize: '16px',
            fontWeight: 600,
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span style={{ color: '#8e9297' }}>#</span>
            general
          </div>
        </div>

        {/* Messages Area */}
        <div style={{
          flex: 1,
          overflowY: 'auto',
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '4px'
        }}>
          {messageList.length === 0 ? (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              color: '#72767d'
            }}>
              <div style={{
                fontSize: '32px',
                marginBottom: '16px'
              }}>💬</div>
              <div style={{
                fontSize: '20px',
                fontWeight: 600,
                color: '#dcddde',
                marginBottom: '8px'
              }}>
                No messages yet
              </div>
              <div style={{
                fontSize: '14px'
              }}>
                Be the first to send a message!
              </div>
            </div>
          ) : (
            <>
              {messageList.map((msg, index) => {
                const isYou = msg.author === 'You';
                const prevMsg = index > 0 ? messageList[index - 1] : undefined;
                const showAvatar = index === 0 || !prevMsg || prevMsg.author !== msg.author;
                const nextMsg = messageList[index + 1];
                const showTimestamp = !nextMsg || 
                  new Date(msg.timestamp).getTime() - new Date(nextMsg.timestamp).getTime() < -300000;
                
                return (
                  <div
                    key={msg.id}
                    style={{
                      display: 'flex',
                      padding: '4px 16px',
                      gap: '16px',
                      cursor: 'pointer',
                      borderRadius: '4px',
                      transition: 'background-color 0.15s ease-out'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#32353b';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    {showAvatar ? (
                      <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        backgroundColor: isYou ? userColor : getRandomColor(),
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#fff',
                        fontSize: '16px',
                        fontWeight: 500,
                        flexShrink: 0,
                        cursor: 'pointer'
                      }}>
                        {getInitials(msg.author)}
                      </div>
                    ) : (
                      <div style={{ width: '40px', flexShrink: 0 }} />
                    )}
                    <div style={{
                      flex: 1,
                      minWidth: 0,
                      paddingTop: showAvatar ? '0' : '4px'
                    }}>
                      {showAvatar && (
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          marginBottom: '4px'
                        }}>
                          <span style={{
                            fontSize: '16px',
                            fontWeight: 600,
                            color: '#fff'
                          }}>
                            {msg.author}
                          </span>
                          <span style={{
                            fontSize: '12px',
                            color: '#72767d',
                            marginLeft: '4px'
                          }}>
                            {formatTime(msg.timestamp)}
                          </span>
                        </div>
                      )}
                      <div style={{
                        fontSize: '16px',
                        color: '#dcddde',
                        wordBreak: 'break-word',
                        lineHeight: '1.375',
                        whiteSpace: 'pre-wrap'
                      }}>
                        {msg.content.replace('Message received: ', '')}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Input Area */}
        <div style={{
          padding: '0 16px 24px',
          backgroundColor: '#36393f'
        }}>
          <form onSubmit={handleSubmit}>
            <div style={{
              backgroundColor: '#40444b',
              borderRadius: '8px',
              padding: '11px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: '16px'
            }}>
              <div style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <input
                  ref={inputRef}
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={`Message #general`}
                  style={{
                    flex: 1,
                    backgroundColor: 'transparent',
                    border: 'none',
                    outline: 'none',
                    color: '#dcddde',
                    fontSize: '16px',
                    lineHeight: '20px',
                    fontFamily: 'inherit',
                    padding: 0
                  }}
                />
              </div>
              <button
                type="submit"
                disabled={!message.trim()}
                style={{
                  backgroundColor: message.trim() ? '#5865f2' : 'transparent',
                  border: 'none',
                  borderRadius: '4px',
                  padding: '6px 12px',
                  color: '#fff',
                  fontSize: '14px',
                  fontWeight: 500,
                  cursor: message.trim() ? 'pointer' : 'not-allowed',
                  opacity: message.trim() ? 1 : 0.5,
                  transition: 'background-color 0.15s ease-out'
                }}
                onMouseEnter={(e) => {
                  if (message.trim()) {
                    e.currentTarget.style.backgroundColor = '#4752c4';
                  }
                }}
                onMouseLeave={(e) => {
                  if (message.trim()) {
                    e.currentTarget.style.backgroundColor = '#5865f2';
                  }
                }}
              >
                Send
              </button>
            </div>
          </form>
    </div>
    </div>
    </div>
  );
}
