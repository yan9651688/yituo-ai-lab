import {makeBook} from './ledger-book.mjs'
self.onmessage=e=>{
 try{const binary=makeBook(e.data);self.postMessage(binary,[binary.buffer])}
 catch{self.postMessage(null)}
}
