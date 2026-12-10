<template>

<!--调用组件 开始-->

<!--选择素材图片组件-->
<selectimg 
  v-if="PAGEDATA.selectimg_open" 
  v-on:add_img_callback="FUN.Add_Callback" 
  :data="PAGEDATA"
/>

<!--调用组件 结束-->

<!--内容部分 菜单 右侧列表 开始-->
<a-layout style="height: 100vh;width: 100vw;">

    <!--内容部分 菜单 右侧列表 开始-->
    <a-layout>

      <!--左侧 菜单组件  开始-->
      <menu_left :menudata="PAGEDATA.menudata" /> <!--局部组件-->
      <!--左侧 菜单组件  结束-->

      <a-layout-content class="content_border flex flex-col h-screen overflow-hidden">

        <!--head 导航组件  开始-->
        <menu_head />
        <!--head 导航组件  结束-->

        <div class="flex-shrink-0 p-4 border-b border-gray-200 bg-white">
          
            <a-space>

              <div class="text-sm w-122">
                <a-cascader
                  v-model:value="OSSUPLOAD.folderId"
                  :options="netImageFolderOptions"
                  :load-data="OSSUPLOAD.loadNetImageFolder"
                  :display-render="OSSUPLOAD.getlable"
                  placeholder="选择存储白底图的素材文件夹"
                  style="width: 100%;"
                  @change="OSSUPLOAD.changfile"
                  change-on-select
                />
                
              </div>

                <a-upload
                  v-model:file-list="FUN.fileList"
                  name="file"
                  @change="FUN.handleChange"
                  :action="API.AppSrtoreAPI.oss.UploadImage"
                  :showUploadList="false"
                  :maxCount="10"
                  :before-upload="FUN.beforeUpload"
                  :multiple="true"
                >
                  <a-button type="dashed">
                    <PlusOutlined />
                    本地图片
                  </a-button>
                </a-upload>

              <a-button type="dashed" @click="FUN.changimgopen">
                <PlusOutlined /> 素材图片
              </a-button>

              <!-- <a-button 
                type="primary" 
                @click="CreateTask.BatchAdd"                 
                :loading="CreateTask.loading"
              >批量处理</a-button> -->

            </a-space>
        </div>



        <div v-if="data.length===0" class="flex-1 overflow-y-auto bg-gray-50 p-4 flex justify-center">
          
          <!--暂无数据的列表样式-->

          <div class="w-122 h-22 mt-90 text-center">

            <!--显示图标-->
            <div class="m-3 text-base mb-6">
              <img src="/public/w_1.png" />
            </div>
            <div class="m-3 text-base mb-5">
              暂无图片
            </div>
            <div class="m-3 text-base mb-5">
              添加图片素材 支持批量 自动检测
            </div>

          </div>


        </div>

        <div v-else class="flex-1 overflow-y-auto bg-gray-50 py-4">

          <!--列表-->
          <a-list
            :grid="{ gutter:[0,10], column:5 }"
            size="default"
            :data-source="data"
          >
            <template #renderItem="{ item,index }">

              <a-list-item style="margin: 0; padding: 0 10px;">

                <a-card size="small" class="card_style" hoverable>
                  
                  <!--处理图片 白底图-->
                  <div class="flex justify-center pt-2">


                    <!--原始图片-->
                    <div class="rounded-md p-1 border border-gray-200 cursor w-[80px] flex-shrink-0">
                      <a-image
                        style="height: 76px;"
                        :src="item.url"
                        fallback="/src/assets/image_defule.png" 
                      />
                    </div>


                    <!--处理好的白底图片-->
                    <div class="ml-4 w-[80px] rounded-md border border-gray-200 flex-shrink-0">

                      <!--图片 待处理 loading图标-->
                      <div class="flex justify-center items-center" v-if="item.status === '0'" style="width: 80px;height: 80px;">
                        
                        <div class="mt-4">
                          <a-spin size="small"/>
                          <p class="text-sm text-gray-300">处理中</p>
                        </div>

                      </div>
                      
                      <!--图片 处理成功 可预览-->
                      <span v-else-if="item.status === '1'">
                        <a-image
                          style="height: 80px;border-radius: 4px;"
                          :src="item.w_url"
                          fallback="/src/assets/image_defule.png" 
                        />
                      </span>

                      <!--图片 处理失败 -->
                      <div 
                        v-else-if="item.status === '2'" 
                        class="flex justify-center items-center text-sm text-red-300" 
                        style="width: 80px;height: 80px;">
                        <div class="mt-4">
                          <ExclamationCircleOutlined two-tone-color="#eb2f96" style="font-size: 18px;"/>
                          <br />
                          处理失败
                        </div>
                      </div>


                      
                      <!--等待处理-->
                      <div 
                        v-else-if="item.status === undefined" 
                        class="flex-1 flex items-center justify-center text-sm text-gray-300" 
                        style="width: 80px;height: 80px;">
                        <div class="mt-4">
                          <CoffeeOutlined two-tone-color="#eb2f96" style="font-size: 18px;" />
                          <br />
                          等待处理
                        </div>
                      </div>

                    </div>

                  </div>


                  <!--图片名称-->
                  <div class="mt-1 pt-2 text-nowrap eading-loose text-base text-gray-700 truncate">

                    {{ item.name }}

                  </div>

                  <!--处理状态-->
                  <div class=" flex-1 text-left min-w-0 h-6">

                    <!--图片检测失败的-原因说明-->
                    <p class="m-0 text-nowrap pt-1 eading-loose text-base truncate">

                      <!--图片素材上传-审核状态 1-等待审核; 2-审核中; 3-通过; 4-拒绝;注意：只有AuditStatus=3时ByteUrl才会返回；-->
                      <a-tag v-if="item.audit_status === undefined" class="text-sm">素材等待上传...</a-tag>
                      <a-tag v-else-if="item.audit_status === '1'" class="text-sm">素材等待审核</a-tag>
                      <a-tag v-else-if="item.audit_status === '2'" class="text-sm" color="orange">
                      素材审核中
                      </a-tag>
                      <a-tag v-else-if="item.audit_status === '3'" class="text-sm" color="#87d068">素材审核通过</a-tag>
                      <a-tag v-else-if="item.audit_status === '4'" class="text-sm" color="#ff4d4f">素材拒绝</a-tag>

                      <!--白底图合规-审核状态 undefined=待审核 0=审核中-1=审核通过-2=审核驳回 -->
                      <a-tag v-if="item.detection === undefined" class="text-sm">白底图等待审核...</a-tag>
                      <a-tag v-else-if="item.detection === '0'" class="text-sm" color="orange">白底图审核中</a-tag>
                      <a-tag v-else-if="item.detection === '1'" class="text-sm" color="#87d068">白底图审核通过</a-tag>
                      <a-tag v-else-if="item.detection === '2'" class="text-sm" color="#ff4d4f">
                        <a-tooltip>
                          <template #title>{{ item.error_msg }}</template>
                          白底图审核驳回
                        </a-tooltip>
                      </a-tag>

                    </p>

                  </div>

                  <template #actions>
                      <a-button 
                        type="primary" 
                        ghost
                        size="small" 
                        class="font_size_12"
                        :disabled="item.status !== undefined"
                        @click="CreateTask.Addone(item)"
                      >
                        处理
                      </a-button>
                      <!-- <a href="#" class="font_size_12" @click.prevent="console.log('预览')">对比</a> -->
                      <a href="#" class="font_size_12" @click.prevent="console.log('详情')">详情</a>

                      <a href="#" class="font_size_12" @click.prevent="FUN.handleDelete(index)">删除</a>
                  </template>

                </a-card>

              </a-list-item>
            </template>
          </a-list>
        </div>

        <div class="flex-shrink-0 h-[64px] pt-5 pl-4 pr-8 bg-white border-t border-gray-200 shadow-[0_-2px_8px_rgba(0,0,0,0.05)]" >
          <a-space>

              <a-button type="dashed" @click="FUN.clearlist">清空列表</a-button>

              <a-button 
                type="dashed" 
                @click="LOG.changelogo"
                >
                查看历史记录</a-button>

                <a-button type="dashed" @click="LOG.add">测试添加日志</a-button>
                <a-button type="dashed" @click="PAGEDATA.afterOpenChange">查抽屉看详情</a-button>

          </a-space>

          <nav_pagination :fandata="PAGEDATA" v-on:complete="page_turning"/>

        </div>

      </a-layout-content>

      <!--右侧抽屉 图片详情 开始-->
      <a-drawer
        v-model:open="PAGEDATA.open"
        title="图片详情"
        placement="right"
        width="420"
      >
        <div class="text-sm">
          <p class="mb-2">白底图处理详情</p>
          <p>请从列表中选择图片查看详情。</p>
        </div>

        <template #footer>
          <a-button @click="PAGEDATA.afterOpenChange">关闭</a-button>
        </template>
      </a-drawer>
      <!--右侧抽屉 图片详情 结束-->

      <!--右侧容器 显示 上传素材日志 开始-->
      <a-layout-sider 
        :width="LOG.collopenwidth"
        :collapsed-width="LOG.collclosdwidth"
        v-model:collapsed="LOG.collapsed"
        style="border-left: 1px #f2f2f2 solid;"
        :trigger="null" collapsible>

        <div class="w-[500px] flex flex-col h-screen overflow-hidden ">

          <!-- 新增：顶部标题容器 -->
          <header class="h-15 flex items-center justify-between px-4 pt-4 border-b border-gray-200 bg-white shrink-0">

            <h2 class="text-lg font-semibold text-gray-800">操作日志</h2>
            <!-- 可以在这里放一些操作图标，比如关闭按钮 -->
            <a-button type="text" shape="circle" icon="关闭" @click="LOG.changelogo" />

          </header>


          <!-- 上半部分：自由高度，占据剩余所有空间，内容超出时内部滚动 -->
          <main class="flex-1 overflow-y-auto bg-gray-50">
            
            <div class="bg-white rounded shadow h-full">

              <!--列表数据 为空 loading加载-->

              <!--列表数据 不为空-->
              <a-list
                  item-layout="horizontal" 
                  :data-source="LOG.listdata"
                  :loading="LOG.load_status"
                  class="h-full"
                >
                <template #renderItem="{ item }">
                  <a-list-item>

                  </a-list-item>
                </template>
              </a-list>

            </div>
          </main>

          <!-- 下半部分：固定高度（例如底部操作栏） -->
          <footer class="h-21 flex border-t border-gray-100 items-center justify-center shrink-0">
            <a-space>
              <a-button type="dashed">加载更多</a-button>
              <a-button type="dashed" @click="LOG.changelogo">取消</a-button>
            </a-space>
          </footer>
        </div>
      </a-layout-sider>
      <!--右侧容器 显示 上传素材日志 结束-->

    </a-layout>

</a-layout>

</template>

<script>
import { computed, defineAsyncComponent, markRaw, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import { useStore } from 'vuex';
import { InboxOutlined,PlusOutlined,ExclamationCircleOutlined,CoffeeOutlined } from '@ant-design/icons-vue';
// 网络请求工具引用
import axios from "axios";
import * as TOOL from '@/assets/JS_Model/tool';
import * as utils from '@/assets/JS_Model/public_model';

// 组件引用=====开始
import menu_left from '@/components/layout/menu_left.vue'
import menu_head from "@/components/layout/menu_head.vue";
import nav_pagination from "@/components/nav_pagination.vue";

export default {
  components: {
    InboxOutlined,
    PlusOutlined,
    ExclamationCircleOutlined,
    CoffeeOutlined,
    menu_left,
    menu_head,
    nav_pagination,
    selectimg: defineAsyncComponent(() => import('@/components/AppMarket/Douyinshop/ProductList/selectImg.vue'))
  },
  props: {
    data: { type: Object },
  },
  setup(props, ctx) {

    const store = useStore();// 共享数据
    const tool = new TOOL.TOOL()// 工具方法
    const API = new utils.A_Patch()// 请求接口地址合集
    const PAGEDATA = reactive({
      title: '白底图',
      menudata: {
        key: '105',
        openKeys: 'PicEdit'
      },
      // 查询组件配置
      List_conditions:reactive({
        "page":1,            // 当前页面
        "size":10,           // 显示数量
      }),
      // 右侧抽屉开关状态
      open: false,
      // 抽屉开关完成后的状态同步
      afterOpenChange: () => {
        PAGEDATA.open = !PAGEDATA.open;
        console.log('抽屉状态:', PAGEDATA.open);
      },
    });


    const data = ref([
      
      {
        m_id:'',
        name: '图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称',// 图片名称
        url:'https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_8f3db9b140651219eb9ad8bfdc52c3c2_sx_224494_www800-800',// 图片链接
        task_id:'',
        status:undefined,
        audit_status:undefined,// 素材上传后的-审核状态
        detection:undefined, // 审核状态undefined=待审核 0=审核中-1=审核通过-2=审核驳回
        w_id:undefined,
        w_url:undefined,
        folder_id:undefined,
        file_path:undefined,
        error_msg:"失败原因"
      },
      {
        m_id:'',
        name: '图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称',// 图片名称
        url:'https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_8f3db9b140651219eb9ad8bfdc52c3c2_sx_224494_www800-800',// 图片链接
        task_id:'123',// 任务id
        status:'0',// 白底图任务状态undefined=等待 0=处理中1=处理成功2=处理失败
        audit_status:undefined,// 素材上传后的-审核状态
        detection:undefined, // 审核状态undefined=待审核 0=审核中-1=审核通过-2=审核驳回
        w_id:undefined,
        w_url:'https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_0c530dac914efdbac5ce7291de8530a1_sx_111872_www800-800', // 白底图地址
        folder_id:undefined,
        file_path:undefined,
        error_msg:"失败原因"
      },
      {
        m_id:'',
        name: '图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称',// 图片名称
        url:'https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_8f3db9b140651219eb9ad8bfdc52c3c2_sx_224494_www800-800',// 图片链接
        task_id:'123',// 任务id
        status:'0',// 白底图任务状态undefined=等待 0=处理中1=处理成功2=处理失败
        audit_status:'1',// 素材上传后的-审核状态
        detection:undefined, // 审核状态undefined=待审核 0=审核中-1=审核通过-2=审核驳回
        w_id:undefined,
        w_url:'https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_0c530dac914efdbac5ce7291de8530a1_sx_111872_www800-800', // 白底图地址
        folder_id:undefined,
        file_path:undefined,
        error_msg:"失败原因"
      },
      {
        m_id:'',
        name: '图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称',// 图片名称
        url:'https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_8f3db9b140651219eb9ad8bfdc52c3c2_sx_224494_www800-800',// 图片链接
        task_id:'123',// 任务id
        status:'0',// 白底图任务状态undefined=等待 0=处理中1=处理成功2=处理失败
        audit_status:'2',// 素材上传后的-审核状态
        detection:undefined, // 审核状态undefined=待审核 0=审核中-1=审核通过-2=审核驳回
        w_id:undefined,
        w_url:'https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_0c530dac914efdbac5ce7291de8530a1_sx_111872_www800-800', // 白底图地址
        folder_id:undefined,
        file_path:undefined,
        error_msg:"失败原因"
      },
      {
        m_id:'',
        name: '图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称',// 图片名称
        url:'https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_8f3db9b140651219eb9ad8bfdc52c3c2_sx_224494_www800-800',// 图片链接
        task_id:'123',// 任务id
        status:'1',// 白底图任务状态undefined=等待 0=处理中1=处理成功2=处理失败
        audit_status:'4',// 素材上传后的-审核状态
        detection:undefined, // 审核状态undefined=待审核 0=审核中-1=审核通过-2=审核驳回
        w_id:undefined,
        w_url:'https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_0c530dac914efdbac5ce7291de8530a1_sx_111872_www800-800', // 白底图地址
        folder_id:undefined,
        file_path:undefined,
        error_msg:"失败原因"
      },
      {
        m_id:'',
        name: '图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称',// 图片名称
        url:'https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_8f3db9b140651219eb9ad8bfdc52c3c2_sx_224494_www800-800',// 图片链接
        task_id:'123',// 任务id
        status:'1',// 白底图任务状态undefined=等待 0=处理中1=处理成功2=处理失败
        audit_status:'3',// 素材上传后的-审核状态
        detection:'0', // 审核状态undefined=待审核 0=审核中-1=审核通过-2=审核驳回
        w_id:undefined,
        w_url:'https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_0c530dac914efdbac5ce7291de8530a1_sx_111872_www800-800', // 白底图地址
        folder_id:undefined,
        file_path:undefined,
        error_msg:"失败原因"
      },
      {
        m_id:'',
        name: '图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称',// 图片名称
        url:'https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_8f3db9b140651219eb9ad8bfdc52c3c2_sx_224494_www800-800',// 图片链接
        task_id:'123',// 任务id
        status:'1',// 白底图任务状态undefined=等待 0=处理中1=处理成功2=处理失败
        audit_status:'3',// 素材上传后的-审核状态
        detection:'1', // 审核状态undefined=待审核 0=审核中-1=审核通过-2=审核驳回
        w_id:undefined,
        w_url:'https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_0c530dac914efdbac5ce7291de8530a1_sx_111872_www800-800', // 白底图地址
        folder_id:undefined,
        file_path:undefined,
        error_msg:"失败原因"
      },
      {
        m_id:'',
        name: '官方验证白底图失败的案例',// 图片名称
        url:'https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_8f3db9b140651219eb9ad8bfdc52c3c2_sx_224494_www800-800',// 图片链接
        task_id:'',// 任务id
        status:'1',// 任务状态 0=处理中 1=处理成功2 =处理失败
        audit_status:'3',// 素材上传后的-审核状态
        detection:'2', // 审核状态 undefined=待审核 0=审核中-1=审核通过-2=审核驳回
        w_id:undefined,
        w_url:'https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_0c530dac914efdbac5ce7291de8530a1_sx_111872_www800-800', // 白底图地址
        folder_id:undefined,
        file_path:undefined,
        error_msg:"失败原因"
      },

      {
        m_id:'',
        name: 'Title 1',// 图片名称
        url:'https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_8f3db9b140651219eb9ad8bfdc52c3c2_sx_224494_www800-800',// 图片链接
        task_id:'',// 任务id
        status:'2',// 白底图任务状态undefined=等待 0=处理中1=处理成功2=处理失败
        audit_status:undefined,// 素材上传后的-审核状态
        detection:undefined, // 审核状态undefined=待审核 0=审核中-1=审核通过-2=审核驳回
        w_id:undefined,
        w_url:undefined, // 白底图地址
        folder_id:undefined,
        file_path:undefined,
        error_msg:"失败原因"
      },
      
    ]);


    // 选择素材文件夹方式
    const OSSUPLOAD = reactive({

      // 选择上传的素材文件夹id
      folderId: ['0'], // 默认选择根目录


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
        }else if(OSSUPLOAD.folderId.length > 0){// 文件夹不为空
          OSSUPLOAD.uploaddragger_stats = false; // 启用上传拖拽
        }
      },

      // 获取选择labels
      getlable:(lable)=>{
        OSSUPLOAD.file_name = lable.labels.join('/')
        return lable.labels.join('/')
      },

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

    })

    // 联级选择器文件夹选项-初始默认值
    const netImageFolderOptions = ref([{
      value: '0',
      label: '素材库',
      isLeaf: false,
      children: OSSUPLOAD.convertTreeToCascader([])
    }]);
    // 联级选择器文件夹选项

    // 主列表方法
    const FUN = reactive({
      // 上传地址

      // 选择本地图片
      fileList:ref([]),
      // 选择素材
      selectimg_open:false,           // 选择图片插件开启状态；
      setimg_name:'',                 // 添加图片的对象['PicList','long_img_List','white_img','video','des']

      // 图片组件获取地址后添加到页面容器：：：回调方法
      Add_Callback:(select_data)=>{

        var tips = false; // 提示选择图片素材

        // 验证格式
        select_data.forEach(element => {

          console.log(element)

          // 格式
          var type = element.photo_info;

          if(type){

            var sucai_obj = {
              m_id:element.material_id,
              name: element.materil_name,// 图片名称
              url: element.byte_url,
              task_id:undefined,// 任务id
              status:undefined,// 白底图任务状态undefined=等待 0=处理中1=处理成功2=处理失败
              audit_status:undefined,// 素材上传后的-审核状态
              detection:undefined, // 审核状态undefined=待审核 0=审核中-1=审核通过-2=审核驳回
              w_id:undefined,
              w_url:undefined, // 白底图地址
              folder_id:undefined,
              file_path:undefined,
              error_msg:undefined
            }

            data.value.unshift(sucai_obj)// 图片格式添加 到页面处理列表

          }else{
            tips = true
          }

          // 提示选择图片素材
          if(tips){
            tool.Fun_.message('info','仅支持图片文件处理！')
          }

        });
        
      },

      // 选择素材按钮方法
      changimgopen:()=>{
        PAGEDATA.selectimg_open = !PAGEDATA.selectimg_open;
      },

      // 本地图片选择操作监听时间
      handleChange:async(info)=>{

        // console.log('选择本地图片:',info.file.status)

      },

      // 上传前===方法拦截==[验证]，返回true继续上传，回复false中断上传
      beforeUpload:file => {

        // 验证选择文件格式，仅支持图片主流格式
        let isPNG = FUN.verification_image_type(file)// 验证上传文件格式类型
        if(isPNG !== true){ // 不匹配的格式
          return false
        }else{// 符合的格式
          console.log('格式', isPNG)
        }

        // 文件大小验证
        const isLt10M = file.size / 1024 / 1024 < 10;
        console.log('文件大小',isLt10M)

        // 验证数量

        // 验证大小

        // 上传到云oss，返回地址；

        // 添加到页面列表

        if (!isLt10M) {
          message.error('文件大小不能超过 10MB');
          return false; // 校验不通过，阻止上传
        }

        // 将上传的图片地址添加到页面地址

        // 核心：返回 false 阻止组件默认的自动上传行为
        return false; 

      },

      // 清除表内容
      clearlist:()=>{
        data.value = []
      },

      // 清除记录
      handleDelete:(index)=>{
        console.log(index)
        data.value.splice(index, 1); 
      },

      // 图片格式验证
      verification_image_type:(file_obj)=>{
        let type_list = ['image/png','image/jpg','image/jpeg','image/webp','image/gif']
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

      

    })

    // 处理白底图方法
    const CreateTask = reactive({

      loading:false,// 按钮处理状态

      // 批量处理白底图===Celery===后台任务==高级版功能
      BatchAdd:()=>{

        console.log(OSSUPLOAD.folderId)

        // =============================== 验证选择素材文件是否为空
        if(OSSUPLOAD.folderId === undefined){ // 素材文件为空
          tool.Fun_.message('info','请选择文件夹，素材文件不能为空！')
          return
        }else{// 素材文件 不为空
          var folder_id  = OSSUPLOAD.folderId.at(-1);    // 文件目录id
          var file_path = OSSUPLOAD.file_name;           // 文件夹路径
          // console.log('文件夹id',folder_id, file_path) // 验证选择素材文件是否为空
        }

        // ================================= 获取为处理的图片列表
        var w_img_list = []

        data.value.forEach(element=>{// 读取列表

          console.log(element.status)

          // 筛选出未处理的图片
          
          // 处理好的图片存储到素材文件夹

        })

        if(w_img_list.length === 0){
          tool.Fun_.message('info','暂无需要处理的图片！')
          return
        }

        console.log('处理开始ing')
      },

      // 单个处理==》前端调用
      oneloading:false, // 处理按钮状态
      Addone:async(element)=>{
        
        console.log('单个处理',element)

        // 第一步=================验证文件夹id
        var file_obj = CreateTask.VerifyFolderId(); // 验证必填参数文件夹id&文件路径

        if(file_obj !== false){ // 验证文件夹id&文件路径成功

          element.folder_id = file_obj.folder_id; // 文件目录id
          element.file_path = file_obj.file_path // 文件夹路径
          
        }else{ // 文件夹id未填写=》》终端任务

          tool.Fun_.message('info','请选择文件夹，素材文件不能为空！')

          return

        }
        // 第一步=================验证文件夹id





        // 第二步=================验证状态
        var url = element.url;          // 图片地址不为空、不为undefined、状态为未处理的图片，才可以提交白底图接口
        var e_status = element.status;  // 1任务状态 undefined=等待处理 0=处理中 1=处理成功 2=处理失败

        if(e_status === undefined && url !== undefined && url !== ''){     // 提交白底图接口
          
          // console.log('接口处理白底图', folder_id, file_path, element.url)
          try{

            // 1、请求ALIYUN接口=====>生成白底图====>返回url===开始
            const white_pic_res = await CreateTask.GetWhitePic(element)

            let status = white_pic_res.status; // 接口返回状态

            if(status !== 200){ // 接口请求失败

              element.status = '2' // 任务状态 0=处理中 1=处理成功2 =处理失败
              element.error_msg = '请求白底图接口失败！'
              
              LOG.add(element); // 添加到操作日志列表

              tool.Fun_.message('info','请求白底图接口失败！')

              return
            }
            // 请求ALIYUN接口=====>生成白底图====>返回url===结束





            // 2、上传到素材库===链接请求素材库====开始
            const upload_res = await CreateTask.UploadImage(element.name, white_pic_res.data.data.Data.ImageURL)
            let w_id = upload_res.data.data.material_id; // 白底图的->素材id
            element.w_id = w_id;

            // 上传成功后 轮询请求 需要4秒 才审核完毕；
            const result = await CreateTask.polling(element, {
                APIurl: API.AppSrtoreAPI.material.detaile,// 请求素材审核状态的API地址
                maxAttempts: 3, // 假设只允许轮询3次
                postdata:{
                  "material_id": w_id
                },
            });

            console.log('任务执行完成：', result); // 素材上传 请求了3次，间隔4秒/次 返回结果

            // 素材审核状态; 1-等待审核; 2-审核中; 3-通过; 4-拒绝;注意：只有AuditStatus=3时ByteUrl才会返回；
            let audit_status = result.data.data.material_info.audit_status;

            // 【上传失败】>> 记录到日志
            // 提示上传失败

            // 【上传成功】>> 继续下一步
            if(audit_status === 3){// 素材审核通过>>继续下一步>>改变页面任务状态
              
              // 验证白底图是否合格
              CreateTask.VerifyWhitePic(element, element.w_url)

            }else if(audit_status === 4){// 素材审核驳回>>继续下一步>>改变页面任务状态

              LOG.add(element); // 添加到操作日志列表

              return
            
            }

            // 2、上传到素材库===链接请求素材库====结束

          } catch (error) { // 请求失败
            element.status = '2' // 任务状态 0=处理中 1=处理成功2 =处理失败
            console.error('请求消息组件失败:', error);
          } finally { // 请求完成后，无论成功或失败，都将按钮loading状态重置为false
            CreateTask.oneloading = false // 按钮loading状态
          }


        }else{

          tool.Fun_.message('info','已处理过的图片，无法重复提交图片！')

          return

        }

      },

      // 验证必填参数文件夹id&文件路径
      VerifyFolderId:()=>{
        // =============================== 验证选择素材文件是否为空
        if(OSSUPLOAD.folderId === undefined){ // 素材文件为空
          return false
        }else{// 素材文件 不为空
          // var folder_id  = OSSUPLOAD.folderId.at(-1);    // 文件目录id
          // var file_path = OSSUPLOAD.file_name;           // 文件夹路径
          // console.log('文件夹id',folder_id, file_path) // 验证选择素材文件是否为空
          return {
            folder_id: OSSUPLOAD.folderId.at(-1),
            file_path:OSSUPLOAD.file_name
          }
        }
        // ================================= 获取为处理的图片列表
      },

      // 请求白底图地址
      GetWhitePic:async(element)=>{

        element.status = '0' // 任务状态 0=处理中 1=处理成功2 =处理失败

        const res = await  axios.post(API.AppSrtoreAPI.oss.CreateWhiteImage,{
          "url":element.url
        })
        console.log('请求白底图接口返回结果',res)
        return res

      },

      // 验证白底图是否合规
      VerifyWhitePic:async(element, w_url)=>{
        

        element.detection = '0' // 审核状态undefined=待审核 0=审核中-1=审核通过-2=审核驳回

        // 诊断通过=》true
        const res = await axios.post(API.AppSrtoreAPI.dou_product.imgwhiteCheck,{
          
          "image_url":w_url

        })

        
        // type 0 代表合规，1 为边界问题，2 为无主体，3 含水印 / Logo，4 画面不居中，5 存在色块遮挡，6 背景非白底。
        let type_info = {
          '0': '合规',
          '1': '边界问题',
          '2': '无主体',
          '3': '含水印 / Logo',
          '4': '画面不居中',
          '5': '存在色块遮挡',
          '6': '背景非白底'
        }

        var code = res.data.code; // 诊断结果code 10000=成功 1=失败

        console.log('返回请求码', res)

        if(code !== 10000){
          
          element.detection = '2' // 白底图审核状态undefined=待审核 0=审核中-1=审核通过-2=审核驳回//

          LOG.add(element); // 添加到操作日志列表

          tool.Fun_.message('info','白底图合规验证失败！')

          return

        }else if(code === 10000){

          var msg = '';

          var pred = res.data.data.pred; // 诊断结果
          
          var type_list = res.data.data.type; // 诊断类型 0=合规，1=边界问题，2=无主体，3=含水印 / Logo，4=画面不居中，5=存在色块遮挡，6=背景非白底。
          
          // 诊断通过= pred == 1 且 type == 0
          if(pred === '1' && type_list[0] === '0'){

            element.detection = '1' // 审核状态undefined=待审核 0=审核中-1=审核通过-2=审核驳回
            
            LOG.add(element); // 添加到操作日志列表

          }else{

            element.detection = '2' // 审核状态undefined=待审核 0=审核中-1=审核通过-2=审核驳回

            type_list.forEach(number_ => {
              msg = msg + type_info[number_] + '|'
            });

            element.error_msg = msg // 诊断结果

            LOG.add(element); // 添加到操作日志列表

            console.log('白底图合规验证结果', element)

          }
        }
      },

      // 上传图片到素材库
      UploadImage:async(material_name,url)=>{
        const res = await axios.post(API.AppSrtoreAPI.material.uploadmaterial,{
          "folder_id": OSSUPLOAD.folderId.at(-1),
          // "file_path": OSSUPLOAD.file_name,
          "url":url,
          "material_name":material_name
        })

        return res
      },
      // 轮询请求素材地址方法
      polling:async function poll(element, options = {}) {

          const {
              interval = 4000,      // 间隔 ms
              maxAttempts = 20,     // 最大轮询次数
              timeout = 60000,      // 总超时 ms
              onProgress,           // 进度回调
              APIurl = undefined,   // post-API-地址
              postdata = undefined  // post-data发送数据
              // 状态字段
          } = options;
          
          const startTime = Date.now();
          
          for (let i = 0; i < maxAttempts; i++) {

              // 检查总超时
              if (Date.now() - startTime > timeout) {
                  throw new Error('轮询超时');
              }
                            
              const data = await axios.post(APIurl, postdata)

              // const data = await res.json();
              
              onProgress?.(data, i + 1);

              // 检查状态字段 审核完毕 输出 状态
              let audit_status = data.data.data.material_info.audit_status; // 素材审核状态; 1-等待审核; 2-审核中; 3-通过; 4-拒绝;注意：只有AuditStatus=3时ByteUrl才会返回；


              if (audit_status === 3 ) { // 审核通过或驳回

                  element.audit_status = '3'; // 变更上传素材状态为：审核中
                  element.status = '1'; // 变更上传素材状态为：处理成功
                  element.w_url = data.data.data.material_info.byte_url; // 回填白底图url到数据对象element
                  return data;

              }else if(audit_status=== 4){ // 审核拒绝

                  element.audit_status = '4'; // 变更上传素材状态为：审核拒绝
                  element.status = '1'; // 变更上传素材状态为：处理成功
                  element.error_msg = '素材审核拒绝原因'; // 审核拒绝原因
                  return data;

              }
              else if(audit_status=== 1){ // 等待审核

                  element.audit_status = '1'; // 变更上传素材状态为：等待审核
              
              }else if(audit_status=== 2){ // 审核中
                
                  element.audit_status = '2';// 变更上传素材状态为：审核中

              }else{

                  console.log('轮询中，等待审核结果', audit_status)

              }
              
              // 等待后下一次
              await new Promise(r => setTimeout(r, interval));
          }
          
          throw new Error('超过最大轮询次数');
      },

    })

    // 日志调用方法
    const LOG = reactive({

      listdata:undefined, // 数据列表 // [] 列表为空
      load_status:true,
      collapsed:true,      // 右侧日志容器
      collopenwidth:500,    // 右侧日志容器展开时候的宽度
      collclosdwidth:0,     // 右侧日志容器收起时候的宽度
      collbutton:10,        // 底部按钮距离

      // 切换右侧组件
      changelogo:()=>{
        // PAGEDATA.open=true;
        // console.log('开启抽屉，查看历史记录')
        if(LOG.collapsed){ // 开启日志容器状态
          LOG.collapsed = !LOG.collapsed;
        }else{// 关闭状态
          LOG.collapsed = !LOG.collapsed;
        }
      },
      // 添加日志
      add:(log_obj)=>{

        axios.post(API.AppSrtoreAPI.whitepiclog.add, log_obj).then(res=>{
          console.log('添加日志',res)
        })



      },
      // 列表查询
      list:()=>{

      }

    })

    // 【翻页-组件 回调方法】========================================开始
    const page_turning = (data)=>{

        navData.value.page = data.page;

        navData.value.size = data.page_size;


    }
    

    return {
      PAGEDATA,
      store,
      data,
      FUN,
      OSSUPLOAD,
      netImageFolderOptions,
      API,
      LOG,
      CreateTask,
      page_turning

    };
  }
}
</script>

<style scoped>
.right_box{height: 100%;width: 100%;border-left: 1px #f2f2f2 solid;}
.card_style{margin:0px;font-size: 12px;text-align: center;}
.justify_content{text-align: center;display: flex;align-items: center;/* 垂直居中 */justify-content: center;  /* 水平也居中，不需要可删 */}
</style>
