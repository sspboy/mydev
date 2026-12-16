<template>

<!--素材详情组件-->
<materir_detaile_components v-if="DetaileDate.open" :data="DetaileDate"/>

<!--内容部分 菜单 右侧列表 开始-->
<a-layout style="height: 100vh;width: 100vw;">

    <!--内容部分 菜单 右侧列表 开始-->
    <a-layout>

        <!--左侧 菜单组件  开始-->
        <menu_left :menudata="PAGEDATA.menudata"/>
        <!--左侧 菜单组件  结束-->

        <a-layout-content class="content_border">

          <!--head 导航组件  开始-->
          <menu_head />
          <!--head 导航组件  结束-->

          <div style="margin: 16px auto;width: 440px;">

            <!--选择素材文件夹-->
            <div class="mt-20 mb-7">
              
              <p class="font_size_12">请选择素材文件夹-<span style="color: red;">必填</span></p>
              
              <a-cascader
                  v-model:value="OSSUPLOAD.folderId"
                  :options="netImageFolderOptions"
                  :load-data="OSSUPLOAD.loadNetImageFolder"
                  :display-render="OSSUPLOAD.getlable"
                  placeholder="请选择素材文件夹"
                  style="width: 100%;"
                  @change="OSSUPLOAD.changfile"
                  change-on-select
                />
            
            </div>

              <div style="margin:0 0 20px 0;width: 100%;">
                <a-radio-group v-model:value="PAGEDATA.tag_value" size="default" style="width: 100%; display: flex;">
                  <a-radio-button value="LocalUpload" class="font_size_12" style="flex: 1; text-align: center;">本地素材上传</a-radio-button>
                  <a-radio-button value="ImageUrlUpload" class="font_size_12" style="flex: 1; text-align: center;">图片地址上传</a-radio-button>
                  <a-radio-button value="VideoUrlUpload" class="font_size_12" style="flex: 1; text-align: center;">视频地址上传</a-radio-button>
                </a-radio-group>
              </div>


            
          </div>

        
          <div v-if="PAGEDATA.tag_value === 'LocalUpload'" class="up_neirong">

            <a-upload-dragger
              v-model:fileList="fileList"
              name="file"
              :disabled="OSSUPLOAD.uploaddragger_stats"
              :max-count="10"
              :multiple="true"
              :before-upload="OSSUPLOAD.beforeUpload"
              list-type="picture"
              :progress="OSSUPLOAD.progress"
              :action="API.AppSrtoreAPI.oss.UploadImage"
              :data="OSSUPLOAD.upload_data"
              @change="OSSUPLOAD.handleChange"
              @drop="OSSUPLOAD.handleDrop"
            >
              <p class="ant-upload-drag-icon" style="font-size: 32px;margin-top: 20px;">
                <CloudUploadOutlined />
              </p>
              <p class="ant-upload-text">点击上传或拖住需要上传的素材文件</p>
              <p class="font_size_12">上传文件数量最大支持20个</p>
              <p class="font_size_12">图片支持格式:jpg、png、jpeg、gif;小不超过5MB</p>
              <p class="font_size_12">视频仅支持格式:MP4,文件大小100MB</p>

              <!--自定义列表样式-->
              <template #itemRender="{ file, actions }">
                
                <div class="res_list">

                  <a-row>

                    <!--上传预览图片 开始-->
                    <a-col :span="3">  
                      <div 
                        v-if="file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/webp' || file.type === 'image/gif' || file.type === 'Net_image'" 
                        style="width: 40px;height: 40px;">
                        <img :src="file.thumbUrl" width="100%" style="border-radius: 4px;">
                      </div>
                      <div 
                        v-else-if="file.type === 'video/mp4' " 
                        style="width: 40px;height: 40px;">
                        <img :src="defaultvideoico" width="100%" style="border-radius: 4px;">
                      </div>
                    </a-col>
                    <!--上传预览图片 结束-->


                    <a-col :span="21" style="padding: 4px 0 0 0;">
                      <!--文件名称-->
                      <p class="res_list_title">
                        <a-tooltip>
                        <template #title>{{ file.name }}</template>
                        <a :style="file.status === 'error' ? 'color: red' : ''" >{{ file.name }}</a>
                        </a-tooltip>
                      </p>
                                            
                      <!--上传状态 上传中、成功、失败、失败原因：格式不符合、文件大小不符-->
                      <template v-if="file.status === 'type_error'">
                        <CloseCircleOutlined style="color:red" /> 格式错误-文件格式不符合
                      </template>

                      <!--文件大小超出限制-->
                      <template v-else-if="file.status==='size_error'">
                        <CloseCircleOutlined style="color:red" /> 大小超出限制-文件大小不符合
                      </template>

                      <!--上传中-->
                      <template v-else-if="file.status === 'uploading'">
                         <a-spin size="small" /> 正在上传ing ...
                      </template>

                      <!--素材库 上传成功-->
                      <template v-else-if="file.status === 'done'">
                        <CheckCircleOutlined style="color:green"/> 上传成功 
                        <!-- <a style="color: #1890ff;margin-left: 10px;" href="#" @click="console.log(file)">查看详情</a> -->
                      </template>

                      <!--抖店素材库 上传失败-->
                      <template v-else-if="file.status === 'failure'">
                        <CloseCircleOutlined style="color:red" /> 上传失败
                      </template>

                      <!--上传出错的情况-->
                      <template v-else-if="file.status === 'error'">
                        <CloseCircleOutlined style="color:red" /> 上传失败
                      </template>

                      <!-- <a href="javascript:;" @click="actions.download"><DownloadOutlined /></a> -->
                      <a href="javascript:;" @click="actions.remove" style="float: right;margin-right: 10px;"><DeleteOutlined /></a>

                      <!--进度条-->
                      <a-progress
                          :percent="file.percent || 0"
                          size="small"
                          style="width: 120;"
                          :showInfo="false"
                        />                      

                    </a-col>

                  </a-row>

                </div>
              </template>

            </a-upload-dragger>


            <div class="up_neirong">
              <a-space>
                <a-button type="dashed" @click="OSSUPLOAD.reset">清空上传列表</a-button>
                <a-button type="dashed" @click="MaterialUploadRecord.changelogo">
                  查看历史记录
                    <LeftOutlined v-if="PAGEDATA.collapsed" />
                    <RightOutlined v-else />
                </a-button>
              </a-space>
            </div>
          
          </div>

          <!--图片地址上传-->
          <div v-if="PAGEDATA.tag_value === 'ImageUrlUpload'" class="up_neirong">
            
            <a-textarea
            style="height: 246px; margin-bottom: 20px;" 
            v-model:value="netImageForm.imageUrlText" 
            placeholder="粘贴多个图片地址文本-最多50张-单张图片最大不能超过10MB" 
            allow-clear />

            <div>
              <a-space>
                
                <a-button 
                type="primary"
                :loading="netImageForm.Button_loading"
                @click="netImageForm.address"
                >提交</a-button>


                <a-button type="dashed" @click="MaterialUploadRecord.changelogo">
                  查看历史记录
                    <LeftOutlined v-if="PAGEDATA.collapsed" />
                    <RightOutlined v-else />
                
                </a-button>
              </a-space>
            </div>

          </div>


          <!--视频地址上传-->
          <div v-if="PAGEDATA.tag_value === 'VideoUrlUpload'" class="up_neirong">

            <a-textarea
            style="height: 246px; margin-bottom: 20px;" 
            v-model:value="netVideoForm.videoUrlText" 
            placeholder="粘贴多个视频地址文本-最多10个-单个视频最大不能超过100MB" 
            allow-clear />

            <div>
              <a-space>
                <a-button 
                  type="primary"
                  :loading="netVideoForm.Button_loading"
                  @click="netVideoForm.address"
                  >提交</a-button>
                <a-button type="dashed" @click="MaterialUploadRecord.changelogo">
                  
                  查看历史记录
                  <LeftOutlined v-if="PAGEDATA.collapsed" />
                  <RightOutlined v-else />

                </a-button>
              </a-space>
            </div>

          </div>




        </a-layout-content>

        <!--右侧容器 显示 上传素材日志 开始-->
        <a-layout-sider 
          :width="PAGEDATA.collopenwidth"
          :collapsed-width="PAGEDATA.collclosdwidth"
          v-model:collapsed="PAGEDATA.collapsed" 
          :trigger="null" collapsible>

          <div class="right_box">

            <div style="padding:20px;width: 500px;
              overflow-y: auto;
              overflow-x: hidden;">
              
                <a-list
                  style="height: 90vh;"
                  item-layout="horizontal" 
                  :data-source="MaterialUploadRecord.listdata"
                  :loading="MaterialUploadRecord.load_status"
                >

                  <template #renderItem="{ item }">

                    <a-list-item>

                      <template #extra>

                          <!--图片-->
                            <img
                              v-if="item.type === 'image/jpeg' || item.type === 'image/png' || item.type === 'image/webp' || item.type === 'image/gif' || item.type === 'Net_image'"
                              width="40"
                              alt="logo"
                              :src="item.oss_url || defaultImg"
                              @error="item.oss_url = defaultImg"
                            />
                            <!--视频-->
                            <img
                              v-if="item.type === 'video/mp4' || item.type === 'Net_video'"
                              width="40"
                              alt="logo"
                              :src="item.oss_url || defaultvideoico"
                              @error="item.oss_url = defaultvideoico"
                            />
                            
                      </template>

                      <div class="m_info">

                        <!--文件标题名称-->
                        <div class=" leading-10">
                          <a @click="LookDetaile.go(item)" href="#">{{ item.title }}</a>
                        </div>
                        <!--上传日期-->
                        <div class="black leading-10">
                          上传日期：{{ item.createtime }} 
                        </div>

                        <!--文件大小-->
                        <div class="black leading-5 mb-2">
                          <template v-if="item.file_size === 'None'">
                            文件大小-MB 
                          </template>
                          <template v-else-if="item.file_size != 'None'">
                            文件大小-{{ (item.file_size / 1048576).toFixed(2) }} MB - 
                          </template>
                            文件夹-{{ item.file_path }}

                          类型-
                          <template v-if="item.type === 'Net_video'">网络视频</template>
                          <template v-else-if="item.type === 'Net_image'">网络视频</template>
                          <template v-else-if="item.type === 'video/mp4'">本地视频</template>
                          <template v-else>本地图片</template>

                        </div>

                      </div>

                    </a-list-item>
                    
                  </template>

                </a-list>
            </div>

            <a-affix :offset-bottom="PAGEDATA.collbutton" style="border-top: 1px #f2f2f2 solid;">
                <div style="text-align: center;" class="pt-4">
                  <a-space>
                  <a-button 
                    type="dashed"
                    @click="MaterialUploadRecord.loadfun" 
                    :loading="PAGEDATA.load_status"
                    >点击加载更多</a-button>
                  <a-button type="dashed" @click="MaterialUploadRecord.changelogo">关闭</a-button>
                  </a-space>
                </div>
            </a-affix>

          </div>


        </a-layout-sider>
        <!--右侧容器 显示 上传素材日志 结束-->



    </a-layout>


</a-layout>


  

</template>

<script>
import { computed,ref,reactive,onMounted,h,onUnmounted,defineAsyncComponent } from 'vue';
import { useStore } from 'vuex'
import { CloudUploadOutlined,DeleteOutlined,DownloadOutlined,CloseCircleOutlined,CheckCircleOutlined,LeftOutlined,RightOutlined} from '@ant-design/icons-vue';


// 网络请求工具引用
import axios from "axios";
import * as TOOL from '@/assets/JS_Model/tool';
import * as utils from '@/assets/JS_Model/public_model';

// 组件引用=====开始
import menu_left from '@/components/layout/menu_left.vue'
import menu_head from "@/components/layout/menu_head.vue";
import nav_pagination from "@/components/nav_pagination.vue";
import defaultImg from '@/assets/image_defule.png';
import defaultvideoico from '@/assets/video-ico.png';



export default {
  name: 'Size_optimization',
  components: {
    menu_left,
    menu_head,
    nav_pagination,
    CloudUploadOutlined,DeleteOutlined,DownloadOutlined,CloseCircleOutlined,CheckCircleOutlined,LeftOutlined,RightOutlined,
    // 视频详情-添加组件
    materir_detaile_components: defineAsyncComponent(() => import('@/components/AppMarket/materialmanage/MateriaDetaile.vue')),
  },

  setup(props, ctx) {

    const store = useStore();// 共享数据
    const tool = new TOOL.TOOL()// 工具方法
    const API = new utils.A_Patch()// 请求接口地址合集
    // 组件挂之后---请求数据===============================开始
    // 定义一个函数来处理窗口大小变化 ==
    const handleResize = () => {
      PAGEDATA.innerHeight = window.innerHeight - 180; // 作为表格自适应高度
    };

    const PAGEDATA = reactive({

        title:'素材上传',
        innerHeight: ref(window.innerHeight - 180), // 初始化列表高度
        menudata:{       // 菜单选中配置
            'key':'115',
            'openKeys':'cloudstorage',
            },
        loading:true,         // 列表load状态
        justify:'center',     // 列表内容对齐：loading加载居中设定
        align:'center',       // 列表内容对齐：loading加载居中设定
        
        collapsed:true,       // 右侧日志容器
        collopenwidth:500,    // 右侧日志容器展开时候的宽度
        collclosdwidth:0,     // 右侧日志容器收起时候的宽度
        collbutton:10,        // 底部按钮距离
        
        // 上传记录抽屉状态
        open:false,
        load_status:false,// 加载更多按钮状态

        // 选择上传方式
        tag_value: 'LocalUpload', // 默认选择本地素材上传

    })


    // 上传图片数量限制最多20张
    // 保存图片上传记录，支持图片上传结果可查询、上传成功、上传失败、图片上传到素材库后可审核，支持查看审核状态；
    // 首先上传到oss返回名称以及url
    // 批量上传到抖店素材库，返回素材id以及url


    const fileList = ref([]); // 上传文件列表


    // 本地上传方法
    const OSSUPLOAD = reactive({

      uploaddragger_stats:false, // 上传图片禁用状态
      file_name:undefined,      // 文件路径
      upload_data:{},    // 发送给接口的图片信息

      // 上传文件改变时的状态
      handleChange: async(info) => {
        
        const status = info.file.status;
        
        // 上传中
        if (status === 'uploading') {
          
          // console.log(info.file, info.fileList);

        }
        
        if (status === 'done') { // 上传成功

          let respone = info.file.response;
          console.log('上传成功', info.file);

        } else if (status === 'error') { // 上传失败
          
          console.log('上传失败',`${info.file.name} file upload failed.`);
        
        }

      },
      // 当文件被拖入上传区域时执行的回调功能
      handleDrop:(e)=> {
        
        console.log(e);

      },
      // 获取选择labels
      getlable:(lable)=>{
        OSSUPLOAD.file_name = lable.labels.join('/')
        return lable.labels.join('/')
      },

      // 上传文件之前的钩子，参数为上传的文件，若返回 false 则停止上传。:判断文件大小、文件格式
      beforeUpload:file => {

        let type = file.type;// 上传文件格式

        let isPNG = OSSUPLOAD.verification_image_type(file)// 验证上传文件格式类型

        // 文件上传前的表单数据
        OSSUPLOAD.upload_data.f_id = OSSUPLOAD.folderId.at(-1) || '';// 素材文件夹id
        OSSUPLOAD.upload_data.m_name = file.name;// 素材名称
        OSSUPLOAD.upload_data.file_path = OSSUPLOAD.file_name;// 文件夹路径
        OSSUPLOAD.upload_data.file_size = file.size;// 文件大小
        OSSUPLOAD.upload_data.type = type;// 文件类型

        console.log('上传文件前的表单数据', OSSUPLOAD.upload_data)


        if(isPNG === true && type === 'video/mp4'){//格式验证通过 上传视频大小验证
          isPNG = OSSUPLOAD.verification_file_size(file,100);
        }else if(isPNG === true && type !== 'video/mp4'){//格式验证通过 上传图片文件大小验证
          isPNG = OSSUPLOAD.verification_file_size(file,5);
        }

        // isPNG 为true的情况下上传文件
        return isPNG || Upload.LIST_IGNORE;
      
      },

      // 图片格式验证
      verification_image_type:(file_obj)=>{
        let type_list = ['image/png','image/jpg','image/jpeg','image/webp','image/gif','video/mp4']
        let type = file_obj.type;// 文件格式类型
        if(type_list.includes(type)){
          console.log('格式验证通过',type)
          return true
        }else{
          file_obj.status = 'type_error';
          console.log('格式验证失败',type)
          return false
        }
      },

      // 文件大小验证：：图片不超过5MB; 视频大小不超过200MB
      verification_file_size:(file_obj, max_value)=>{

        let size = file_obj.size/1048576; // kb 1,048,576字节=1mb

        console.log(size.toFixed(2)) // 小数点后2两位

        if(size.toFixed(2) > max_value){
          file_obj.status = 'size_error';// 大小超出限制
          return false
        }else{
          return true
        }
      },

      // 重置
      reset:()=>{
        fileList.value.length = 0;
      },

      // 进度条样式
      progress:{
        strokeColor: {
          '0%': '#108ee9',
          '100%': '#87d068',
        },
        strokeWidth: 3,
        format: percent => `${parseFloat(percent.toFixed(2))}%`,
        class: 'test',

      },

      // 选择上传的素材文件夹id
      folderId: ['0'], // 默认选择根目录

      // 将 treeData 转换为 Cascader 选项
      convertTreeToCascader:(nodes) => {
         if (!nodes || nodes.length === 0) return [];
         return nodes.map(node => ({
            value: String(node.key),
            label: node.title,
            isLeaf: node.isLeaf,
            children: node.children ? convertTreeToCascader(node.children) : undefined
         }));
      },

      // 异步加载联级选择器子文件夹
      loadNetImageFolder:(selectedOptions) => {
        
         const targetOption = selectedOptions[selectedOptions.length - 1];

         targetOption.loading = true;
         
         const folderId = targetOption.value;
         
         console.log(folderId)

         tool.Http_.post(API.AppSrtoreAPI.material.getfolder, {

            "folder_id": folderId,
            "page_num": 1,
            "page_size": 100

         }).then((res) => {
            
            const child_folder_list = res.data.data.folder_info.child_folder;
            
            if (child_folder_list.length > 0) {

                targetOption.children = child_folder_list.map(obj => ({
                    value: String(obj.folder_id),
                    label: obj.folder_name,
                    isLeaf: false,
                }));

                Promise.all(targetOption.children).then(() => {
                    targetOption.loading = false;
                    netImageFolderOptions.value = [...netImageFolderOptions.value];
                });

            } else {
                  targetOption.isLeaf = true;
                  targetOption.loading = false;
                  netImageFolderOptions.value = [...netImageFolderOptions.value];
            }
         });
      },

      // 文件夹-选择器-change事件
      changfile:()=>{

        // console.log('选择的文件夹id', OSSUPLOAD.folderId);

        if(OSSUPLOAD.folderId === undefined){ // 文件夹为空
          OSSUPLOAD.uploaddragger_stats = true; // 禁用上传拖拽
          netImageForm.inputStatus = true; // 禁用图片地址输入
          netVideoForm.inputStatus = true; // 禁用视频地址输入
        }else if(OSSUPLOAD.folderId.length > 0){// 文件夹不为空
          OSSUPLOAD.uploaddragger_stats = false; // 启用上传拖拽
          netImageForm.inputStatus = false; // 启用图片地址输入
          netVideoForm.inputStatus = false; // 启用视频地址输入
        }
      },

      // 视频上传
      uplaod_video:()=>{

      },

      // 上传成功后：：核心：用 Canvas 提取视频第一帧作为封面
      generateVideoCover: (video_url) => {


      }

    })

    // 图片地址上传方法
    const netImageForm = reactive({

      imageUrlText: '', // 图片地址文本
      imageUrlList: [], // 图片地址列表
      inputStatus: true, // 表单状态：选择了文件夹，可以输入
      Button_loading: false,// 提交按钮loading状态

      // 提交图片地址上传
      address:()=>{
        
        netImageForm.Button_loading = true; // 按钮状态开启

        var urls = tool.Fun_.extractUrls(netImageForm.imageUrlText)

        console.log('选择目录', OSSUPLOAD.folderId)

        // 验证-上传文件夹子不能为空
        if (OSSUPLOAD.folderId===undefined || OSSUPLOAD.folderId.length === 0) {
          tool.Fun_.message('info', '请选择上传文件夹')
          netImageForm.Button_loading = false;// 按钮状态关闭
          return
        }

        // 验证-输入图片地址不能为空
        if(urls.length === 0){
          tool.Fun_.message('info', '请输入图片地址，图片地址不能为空，必须http://开头')
          netImageForm.Button_loading = false;// 按钮状态关闭
          return
        }

        // 验证图片数量不超过50张
        if(urls.length > 50){
          tool.Fun_.message('info', '图片不超过50张！')
          netImageForm.Button_loading = false;// 按钮状态关闭
          return
        }

        axios.post(API.AppSrtoreAPI.material.bacthuploadmaterial, {
            
          "folder_id": OSSUPLOAD.folderId.at(-1),
          "pic_list": urls,
          "file_path":OSSUPLOAD.file_name // 上传文件夹路径

        }).then((res) => {

          console.log('图片地址上传结果', res)

          netImageForm.Button_loading = false;// 按钮状态关闭

          // 上传成功
          if(res.data.code === 10000){

            tool.Fun_.message('success', '图片地址上传成功')

            netImageForm.imageUrlText = ''; // 清空输入框

            MaterialUploadRecord.select(); // 刷新上传记录列表

          }else{// 上失败

            tool.Fun_.message('error', '图片地址上传失败：' + res.data.message)

          }
        }).catch((error) => {

          console.error('图片地址上传错误', error)

          tool.Fun_.message('error', '图片地址上传错误，请检查网络或联系管理员')

        });  

      },
    });

    // 视频地址上传方法
    const netVideoForm = reactive({

      videoUrlText: '', // 视频地址文本

      videoUrlList: [], // 视频地址列表

      inputStatus: true, // 表单状态：选择了文件夹，可以输入

      Button_loading: false,// 提交按钮loading状态

      // 提交视频地址上传
      address:()=>{

        netVideoForm.Button_loading = true;// 按钮状态开启

        var urls = tool.Fun_.extractUrls(netVideoForm.videoUrlText)

        // 验证上传文件夹子不能为空
        if (OSSUPLOAD.folderId===undefined || OSSUPLOAD.folderId.length === 0) {
          tool.Fun_.message('error', '请选择上传文件夹')
          return
        }

        // 输入视频地址不能为空
        if(urls.length === 0){
          tool.Fun_.message('error', '请输入视频地址，视频地址不能为空，必须http://开头')
          return
        }

        // 输入视频地址不超过10个
        if(urls.length > 10){
          tool.Fun_.message('error', '视频地址最多不能超过10个')
          return
        }

        console.log('提取的视频地址', urls)
        const upload_video_data = urls.map((item,index)=>({
          'name':Date.now()+ '_'+ index,
          'url':item
          }))

        console.log(upload_video_data)

        // 视频批量上传
        axios.post(API.AppSrtoreAPI.material.batchuploadvideo,{

          "folder_id":OSSUPLOAD.folderId.at(-1),// 文件目录id
          
          "video_list": upload_video_data,// 文件地址列表

          "file_path": OSSUPLOAD.file_name// 文件夹路径

        }).then((res) => {
          
          console.log(res)

          netVideoForm.Button_loading = false;// 按钮状态关闭

          // 上传成功
          if(res.data.code === 10000){

            tool.Fun_.message('success', '图片地址上传成功')

            netVideoForm.videoUrlText = ''; // 清空输入框

            MaterialUploadRecord.select(); // 刷新上传记录列表

          }else{// 上失败

            tool.Fun_.message('error', '图片地址上传失败：' + res.data.message)

          }

        }).catch((error) => {// 错误场景下如何判断

          netVideoForm.Button_loading = false;// 按钮状态关闭

          tool.Fun_.message('error', '图片地址上传错误，请检查网络或联系管理员')

        });

      },


    });


    // 联级选择器文件夹选项-初始默认值
    const netImageFolderOptions = ref([{
      value: '0',
      label: '素材库',
      isLeaf: false,
      children: OSSUPLOAD.convertTreeToCascader([])
    }]);// 联级选择器文件夹选项
    

    // 素材上传记录查询
    const MaterialUploadRecord = reactive({

      page:1, // 默认第一页

      listdata:[],     // 列表数据

      load_status:true,// 加载按钮状态

      // 查询素材上传记录
      select:()=>{
        
        MaterialUploadRecord.load_status = true;// 列表状态load开启

        axios.post(API.AppSrtoreAPI.material.materialloglist,{

          "page": MaterialUploadRecord.page,

          "page_size": 10

        }).then((res)=>{

          console.log('素材上传记录', res)

          // 返回数据不为空
          if(res.data.data !== "None"){

            let aa = res.data.data.map(item => ({
              title: item.m_name,
              createtime: item.create_time,
              status: item.up_status,
              m_id: item.m_id,
              type:item.type,
              id: item.id,
              file_path: item.file_path,
              file_size: item.file_size,
              oss_url: item.oss_url
            }))
            
            setTimeout(() => {

              MaterialUploadRecord.listdata = [...MaterialUploadRecord.listdata, ...aa]

            console.log('素材上传记录', MaterialUploadRecord.listdata)
            
            MaterialUploadRecord.load_status = false;// 列表状态load 关闭

            PAGEDATA.load_status = false;
              
            }, 1000);
            

          }else{// 返回数据为空
            
            MaterialUploadRecord.load_status = false;// 列表状态load 关闭
            PAGEDATA.load_status = false;
            tool.Fun_.message('info','没有更多数据了')

          }

        })

      },

      // 开启抽屉查看历史记录
      changelogo:()=>{
        // PAGEDATA.open=true;
        // console.log('开启抽屉，查看历史记录')
        if(PAGEDATA.collapsed){ // 开启日志容器状态
          PAGEDATA.collapsed = !PAGEDATA.collapsed;
          MaterialUploadRecord.select()// 查询日志记录

        }else{// 关闭状态
          PAGEDATA.collapsed = !PAGEDATA.collapsed;
          setTimeout(() => {
            MaterialUploadRecord.listdata = [];// 清空日志记录
            MaterialUploadRecord.page = 1;
          }, 100);
        }
      },

      // 关闭抽屉事件
      closelogo:()=>{
        PAGEDATA.open=false;
        console.log('关闭抽屉，查看历史记录')
        MaterialUploadRecord.page = 1;  // 默认页数
        MaterialUploadRecord.listdata = [];// 默认列表为空
      },

      // 加载更多按钮
      loadfun:()=>{
        PAGEDATA.load_status = true;
        MaterialUploadRecord.page = MaterialUploadRecord.page + 1;
        MaterialUploadRecord.select()

      },

      // 判断页面图片是否有效
      isImageValid: async (url) => {
        const result = await checkImageLoad(url);
        console.log(result.url);      // 图片地址
        console.log(result.success);  // true / false
      }


    })

    // 详情查看配置
    const DetaileDate = reactive({
      open:false,
      item:undefined,
      type:undefined,
      m_id:undefined,// 素材id
    })

    // 查看详情方法
    const LookDetaile = reactive({
      
      // 打开详情
      go:(item)=>{
        console.log('查看详情', item)
        DetaileDate.open = true; // 加载组件
        DetaileDate.item = item;


      }

    })

    
    





    return {
      PAGEDATA,
      store,
      OSSUPLOAD,
      fileList,
      API,
      netImageFolderOptions,
      MaterialUploadRecord,
      defaultImg,
      defaultvideoico,
      netImageForm,
      netVideoForm,
      DetaileDate,
      LookDetaile
    };
  }
}
</script>
<style scoped>
.right_box{height: 100%;width: 100%;border-left: 1px #f2f2f2 solid;}
.res_list{border: 1px silver dotted;padding: 4px;margin: 10px 0 10px 0;border-radius: 4px;height: 50px;}
.res_list_title{width: 100px;overflow: hidden;margin: 0;float: left;margin-right: 20px;height: 20px;
  white-space: nowrap; /* 强制文本不换行 */
  overflow: hidden; /* 隐藏溢出内容 */
  text-overflow: ellipsis; /* 溢出部分显示省略号 */}
.footerStyle{text-align: center;background-color: #fff;padding: 0;margin-top: 20px;}
.m_info{font-size: 12px;}
.m_info p{font-size: 12px;margin: 0;padding: 0;}
.ant-list-item{padding:10px 0;}
.up_neirong{margin: 20px auto;width: 440px;text-align: center; clear: both;}
</style>