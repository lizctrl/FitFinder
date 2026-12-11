/* Notification display only. No cache, timer, push endpoint or personal data. */
self.addEventListener('notificationclick', event => {
 event.notification.close();
 event.waitUntil((async()=>{
  const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  const client=windows.find(client=>new URL(client.url).origin===self.location.origin&&new URL(client.url).pathname==='/');
  if(client){await client.focus();client.postMessage({type:'FITFINDER_SERIES_NOTICE'});}
  else await self.clients.openWindow('/#live-workout');
 })());
});
