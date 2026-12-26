// Only numeric coordinates are written into Lua. Names and settings stay local.
function sceneScript(layers, ratio) {
  const data = layers
    .map((a) => '  {' + a.map((v) => Number(v).toFixed(8)).join(',') + '}')
    .join(',\n')
  return `-- FrameFold | add under Tools > Scripts in OBS Studio
local obs = obslua
local source_name = ""
local boxes = {
${data}
}
function script_description()
 return "Enter an existing active input source name, then create a new 16:9 scene. Check the script log for errors. This does not switch your current scene."
end
function script_update(settings)
 source_name = obs.obs_data_get_string(settings, "source")
end
local function warn(message)
 obs.script_log(obs.LOG_WARNING, message)
 return false
end
local function build()
 local video = obs.obs_video_info()
 if not obs.obs_get_video_info(video) or math.abs(video.base_width/video.base_height-16/9) > 0.005 then
  return warn("Set OBS base canvas to 16:9.")
 end
 local input = obs.obs_get_source_by_name(source_name)
 if not input then return warn("Source not found. Use its exact name from Sources.") end
 local w,h = obs.obs_source_get_width(input),obs.obs_source_get_height(input)
 if w==0 or h==0 or math.abs(w/h-${ratio.toFixed(8)})>0.012 then
  obs.obs_source_release(input)
  return warn("Check input dimensions. Source must be active and match your layout aspect ratio.")
 end
 local name = "FrameFold"
 local index = 1
 while true do
  local old = obs.obs_get_source_by_name(name)
  if not old then break end
  obs.obs_source_release(old)
  index=index+1
  name="FrameFold "..index
 end
 local scene=obs.obs_scene_create(name)
 if not scene then obs.obs_source_release(input) return warn("Scene creation failed.") end
 local function round(v) return math.floor(v+0.5) end
 for _,b in ipairs(boxes) do
  local item=obs.obs_scene_add(scene,input)
  if item then
   local crop=obs.obs_sceneitem_crop()
   crop.left=round(b[1]*w)
   crop.top=round(b[2]*h)
   crop.right=math.max(0,w-crop.left-round(b[3]*w))
   crop.bottom=math.max(0,h-crop.top-round(b[4]*h))
   obs.obs_sceneitem_set_crop(item,crop)
   obs.obs_sceneitem_set_alignment(item,5) -- top left
   local pos=obs.vec2()
   pos.x=b[5]*video.base_width
   pos.y=b[6]*video.base_height
   obs.obs_sceneitem_set_pos(item,pos)
   local scale=obs.vec2()
   scale.x=b[7]*video.base_width/(w-crop.left-crop.right)
   scale.y=b[8]*video.base_height/(h-crop.top-crop.bottom)
   obs.obs_sceneitem_set_scale(item,scale)
  else
   warn("Could not add a source to the new scene.")
  end
 end
 obs.obs_scene_release(scene)
 obs.obs_source_release(input)
 obs.script_log(obs.LOG_INFO, "Created "..name)
 return false
end
function script_properties()
 local p=obs.obs_properties_create()
 obs.obs_properties_add_text(p,"source","Source name",obs.OBS_TEXT_DEFAULT)
 obs.obs_properties_add_button(p,"build","Create scene",build)
 return p
end
`
}
