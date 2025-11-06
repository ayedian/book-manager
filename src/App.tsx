import {  } from '@radix-ui/react-dialog'
import './App.css'
import { Button } from './components/ui/button'
import { Dialog, DialogContent, DialogTrigger } from './components/ui/dialog'
import { Input } from './components/ui/input'
import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { Skeleton } from './components/ui/skeleton'
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card'


function App() {

  const [bookTitle, setBookTitle] = useState("");
  const [enableQuery, setIsEnabledQuery] = useState(false);
  const [enableSearch, setIsEnableSearch] = useState(true);

  function handleBookTitleChange(event: React.ChangeEvent<HTMLInputElement>){
    setBookTitle(event.target.value);
  }

  const { data, isPending, isError, error} = useQuery({
    queryKey: ['books'],
    queryFn: async () => {
      const res = await axios.get(`https://openlibrary.org/search.json?q=${encodeURI(bookTitle)}
        &fields=key,title,author_name,author_key,cover_edition_key,first_publish_year,edition_count&offset=0&limit=10`);
      return res.data;
    },
    enabled: enableQuery
  })

  function searchBookTitle() {
    if(bookTitle.trim().length > 0) {
      setIsEnableSearch(false);
      setIsEnabledQuery(true);
    }
  }

  useEffect(() => {
    console.log(bookTitle)
  },[bookTitle])

  useEffect(() => {
    if(data || isError) {
      setIsEnabledQuery(false);
    }
    console.log(data);
  }, [data])

  return (
    <>
      {
        !enableQuery && enableSearch &&
        <div className='flex justify-center items-center w-full h-screen gap-2'>
          <div className='grid'>
            <div className='mb-2'>
            <p className='text-3xl'>Search a Book now.</p>
            </div>
            <div className='flex gap-2'>
              <Input className=' w-fit' onChange={handleBookTitleChange} value={bookTitle} placeholder='Book title...' />
              <Button onClick={searchBookTitle}>
                <p>Search</p>
              </Button>
            </div>
          </div>
        </div>
      }
      {
        isPending && !data && enableQuery &&
        <div className='flex justify-center items-center w-full h-screen gap-2'>
          <Skeleton className='h-[125px] w-[250px] rounded-xl' />
        </div>
        
      }
      {
        error && 
        <div className='flex justify-center items-center w-full h-screen gap-2'>
          <p>Encountered an error: {error.message}</p>
        </div>
      }
      {
        data &&
        <div className='flex items-center w-full gap-2'>
          <div className='grid grid-cols-4 gap-4'>\
            <div className='col-span-1'></div>
            <div className='col-span-2 gap-4'>
              {
                data.docs.map((doc:any) => {
                  return (
                    <Card className='flex gap-2 mb-2 w-full max-w-sm py-2 px-4'>
                      <CardHeader>
                        <CardTitle><b>{doc.title}</b></CardTitle>
                      </CardHeader>
                      <CardContent className='flex gap-4'>
                        <img src={`https://covers.openlibrary.org/b/olid/${doc.cover_edition_key}-M.jpg`} height="250" width="100" alt="Book Cover" />
                        <div className='grid'>
                          {
                            doc.author_name.length > 1 && 
                            <p><b>Authors:</b> {doc.author_name.join(", ")}</p>
                          }
                          {
                            doc.author_name.length == 1 && 
                            <p><b>Author:</b> {doc.author_name}</p>
                          }
                          <p><b>First Published Year:</b> {doc.first_publish_year}</p>
                          <p><b>Number of Editions available:</b> {doc.edition_count}</p>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })
              }
            </div>
            <div className='col-span-1'></div>
          </div>
        </div>
      }
    </>
  )
}

export default App
