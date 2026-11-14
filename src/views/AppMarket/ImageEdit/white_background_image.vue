<template>
<!--内容部分 菜单 右侧列表 开始-->
<a-layout style="height: 100vh;width: 100vw;">

    <!--内容部分 菜单 右侧列表 开始-->
    <a-layout>

      <!--左侧 菜单组件  开始-->
      <menu_left :menudata="PAGEDATA.menudata" /> <!--局部组件-->
      <!--左侧 菜单组件  结束-->

      <a-layout-content class="content_border">

        <!--head 导航组件  开始-->
        <menu_head />
        <!--head 导航组件  结束-->

        <div class="relative h-full w-full">

          <div class="absolute inset-x-0 p-4 top-0 h-1/17 pb-6">
              <a-space>
                <a-button type="dashed">添加本地图片</a-button>

                <a-button type="dashed">添加素材图片</a-button>

                <div>储存文件夹：</div>

                <a-button type="dashed" @click="FUN.clearlist">清空列表</a-button>
              </a-space>
          </div>

          <div v-if="data.length===0" class="absolute inset-x-0 top-19 h-14/17 pt-6 pb-6 bg-gray-50">
            <!--justify_content-->
            <div>白底图创建推荐教程：</div>
            <div>白底图审核规则说明：</div>

            <div>选择图片创建白底图</div>

          </div>

          <div v-else class="absolute inset-x-0 top-20 h-14/17 pt-5 pb-6 bg-gray-50 overflow-auto">

            <!--列表-->
            <a-list
              :grid="{ gutter:[0,10], column:4 }"
              size="default"
              :data-source="data"
            >
              <template #renderItem="{ item }">
                <a-list-item style="margin: 0; padding: 0 10px;">
                  <a-card size="small" class="card_style" hoverable>
                    <div class="flex justify-start">
                      <div class="w-22 h-22 rounded-md bg-blue-100 cursor">
                        asdas
                      </div>

                      <div class="w-22 ml-4 rounded-md bg-blue-100">
                        {{ item.name }}
                      </div>

                      <div class="bg-blue-100 ml-4 text-left">
                        <p class="m-0">文件名称{{ item.name }}伟大大苏打的</p>
                        <p class="m-0">任务状态{{ item.name }} 检测状态：通过</p>
                        <p class="m-0">预览对比{{ item.name }}</p>

                      </div>

                    </div>
                  </a-card>

                </a-list-item>
              </template>
            </a-list>
          </div>


          <div class="absolute pt-4 pl-4 inset-x-0 bottom-0 h-2/17" >
            <a-space>
              <a-button type="dashed" @click="console.log('开始处理')">开始处理</a-button>
              <a-button type="dashed" @click="PAGEDATA.changelogo">查看历史记录</a-button>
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
              
          </div>

          <a-affix :offset-bottom="PAGEDATA.collbutton" >
              <div style="text-align: center;" class="pt-4">
                <a-space>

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
import { computed, defineAsyncComponent, markRaw, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import { useStore } from 'vuex';
import { InboxOutlined } from '@ant-design/icons-vue';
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

    const PAGEDATA = reactive({
      title: '白底图',
      menudata: {
        key: '105',
        openKeys: 'PicEdit'
      },
      collapsed:true,      // 右侧日志容器
      collopenwidth:500,    // 右侧日志容器展开时候的宽度
      collclosdwidth:0,     // 右侧日志容器收起时候的宽度
      collbutton:10,        // 底部按钮距离
      // 切换右侧组件
      changelogo:()=>{
        // PAGEDATA.open=true;
        // console.log('开启抽屉，查看历史记录')
        if(PAGEDATA.collapsed){ // 开启日志容器状态
          PAGEDATA.collapsed = !PAGEDATA.collapsed;
        }else{// 关闭状态
          PAGEDATA.collapsed = !PAGEDATA.collapsed;
        }
      },
    });


    const data = ref([
      {
        name: 'Title 1',// 图片名称
        url:'',// 图片链接
        task_id:'',// 任务id
        status:'0',// 任务状态0=处理中1=处理程2=处理失败
        w_url:undefined // 白底图地址
      },
      {
        name: 'Title 1',// 图片名称
        url:'',// 图片链接
        task_id:'',// 任务id
        status:'1',// 任务状态0=处理中1=处理程2=处理失败
        w_url:undefined // 白底图地址
      },
      {
        name: 'Title 1',// 图片名称
        url:'',// 图片链接
        task_id:'',// 任务id
        status:'2',// 任务状态0=处理中1=处理程2=处理失败
        w_url:undefined // 白底图地址

      },
      {
        title: 'Title 4',
      },
      {
        title: 'Title 5',
      },
      {
        title: 'Title 6',
      },
            {
        title: 'Title 1',
      },
      {
        title: 'Title 2',
      },
      {
        title: 'Title 1',
      },
      {
        title: 'Title 2',
      },
      {
        title: 'Title 3',
      },
      {
        title: 'Title 4',
      },
      {
        title: 'Title 5',
      },
      {
        title: 'Title 6',
      },
            {
        title: 'Title 1',
      },
      {
        title: 'Title 2',
      },
      {
        title: 'Title 1',
      },
      {
        title: 'Title 2',
      },
      {
        title: 'Title 3',
      },
      {
        title: 'Title 4',
      },
      {
        title: 'Title 5',
      },
      {
        title: 'Title 6',
      },
            {
        title: 'Title 1',
      },
      {
        title: 'Title 2',
      },
      {
        title: 'Title 1',
      },
      {
        title: 'Title 2',
      },
      {
        title: 'Title 3',
      },
      {
        title: 'Title 4',
      },
      {
        title: 'Title 5',
      },
      {
        title: 'Title 6',
      },
            {
        title: 'Title 1',
      },
      {
        title: 'Title 2',
      },
      {
        title: 'Title 1',
      },
      {
        title: 'Title 2',
      },
      {
        title: 'Title 3',
      },
      {
        title: 'Title 4',
      },
      {
        title: 'Title 5',
      },
      {
        title: 'Title 6',
      },
            {
        title: 'Title 1',
      },
      {
        title: 'Title 2',
      },
      {
        title: 'Title 1',
      },
      {
        title: 'Title 2',
      },
      
    ]);
    const FUN = reactive({
      
      clearlist:()=>{
        console.log(data)
        data.value = []
      },

    })


    

    return {
      PAGEDATA,
      store,
      data,
      FUN
    };
  }
}
</script>

<style scoped>
.right_box{height: 100%;width: 100%;border-left: 1px #f2f2f2 solid;}
.card_style{margin:0px;font-size: 12px;text-align: center;}
.justify_content{text-align: center;display: flex;align-items: center;/* 垂直居中 */justify-content: center;  /* 水平也居中，不需要可删 */}
</style>
