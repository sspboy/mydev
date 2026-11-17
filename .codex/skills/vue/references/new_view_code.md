<template>
<!--内容部分 菜单 右侧列表 开始-->
<a-layout class="content_style">

    <!--内容部分 菜单 右侧列表 开始-->
    <a-layout>

      <!--左侧 菜单组件  开始-->
      <menu_left :menudata="PAGEDATA.menudata" /> <!--局部组件-->
      <!--左侧 菜单组件  结束-->

      <a-layout-content class="content_border flex flex-col h-screen overflow-hidden">


        <!--head 导航组件  开始-->
        <menu_head />
        <!--head 导航组件  结束-->


        <!--右边容器 开始-->
        <div class="relative h-full w-full">


          <div class="absolute inset-x-0 p-4 top-0 h-1/17 pb-6">

          </div>


          <div class="absolute inset-x-0 top-20 h-14/17 pt-5 pb-6 bg-gray-50 overflow-auto">

          </div>


          <div class="absolute pt-4 pl-4 inset-x-0 bottom-0 h-2/17" >

          </div>

        </div>
        <!--右边容器 结束-->


      </a-layout-content>




    </a-layout>

</a-layout>

</template>

<script>
import { defineAsyncComponent, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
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
      title: '新建页面',
      menudata: {
        key: '105',
        openKeys: 'PicEdit'
      },
    });

    // 监听器
    watch(() => props.data, (newVal, oldVal) => {
      console.log('模板名称 组件已挂载')
    }, { deep: true })
    
    // 生命周期
    onMounted(() => {
      console.log('模板名称 组件已挂载')
    })
    
    // 暴露给父组件的方法
    expose({
      reset: () => { 
        console.log('模板名称 组件已挂载')
       }
    })



    

    return {
      PAGEDATA,
      store,

    };
  }
}
</script>

<style scoped>
.content_style{height: 100vh;width: 100vw;}
</style>
