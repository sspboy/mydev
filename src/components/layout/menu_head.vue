<template>
    
    <div class="head w-full" style="background-color: #fff;">

      <div class="logo_text cursor">

        <!--收起 弹出按钮-->
        <a-button 
          type="text" 
          size="small" 
          style="float: left;" 
          class="mt-2 mr-4"
          @click="() => { store.commit('menu/change') }">
            <menu-unfold-outlined v-if="store.state.menu.coll" class="trigger" />
            <menu-fold-outlined v-else class="trigger" />
        </a-button>
        
        <div class="font_size_12 mt-[11px]">
          {{ store.state.member.message.user_data.brand_name }}
          <span class="px-[6px] py-[1px] rounded-2xl mt-[11px] ml-[10px] text-sm bg-blue-600 text-amber-50">基础版</span>

        </div>

      
      </div>

      <div class="font_size_12 cursor right_tips" @click="Login_out">
        <LogoutOutlined style="margin: 0 3px;" />
        退出
      </div>

      <div class="font_size_12 cursor right_tips">
        <MehOutlined style="margin: 0 3px;" />
        {{ store.state.member.message.user_data.id }}
      </div>

      <div class="font_size_12 cursor right_tips">

        <!-- <div ref="myDiv" id="mytest" style="font-size: 12px;"></div> -->

      </div>

    </div>
</template>

<script>
import {defineComponent,computed, reactive,ref,onBeforeMount,onMounted} from 'vue';

import { useStore } from 'vuex'
import {LogoutOutlined, MehOutlined,BellOutlined,MenuFoldOutlined,MenuUnfoldOutlined} from '@ant-design/icons-vue'
import axios from 'axios';
import { useRouter } from "vue-router"; // 导入路由
// 组件引用

// 方法引用
import * as utils from '@/assets/JS_Model/public_model';
import * as TOOL from '@/assets/JS_Model/tool';

export default defineComponent({

  name: "menu_head",

  components: {
    MenuFoldOutlined,
    MenuUnfoldOutlined,
    BellOutlined,
    LogoutOutlined,
    MehOutlined,
  },

  // 接受父组件数据
  props:{
    user_data:{
      type:Object // 数据类型效验
    }
  },

  setup(props){
    const bottom = ref(10);

    const tool = new TOOL.TOOL()   // 工具方法
    const API = new utils.A_Patch()// 请求接口
    const router = useRouter();    // 初始化路由方法
    const store = useStore();      // 共享数据
    const myDiv = ref(null)        // 消息通知容器
    const Aititle = ref(null)     // ai标题托管容器

    const shopid=ref(undefined);// 店铺id
    const appId=ref('583');// 应用id
    const token=ref(undefined);// 前端token
    
    onBeforeMount(async () => {

      // 共享会员数据刷新
      await store.dispatch('member/get').then(()=>{

        // 未登录提示
        if(store.state.member.message.user_data === 'NOT_Login_Power'){
              router.push('/pleaselogin')// 权限提示页面 点击去登录
        }

        var s = store.state.member.message.shop.id;//店铺id
        
        shopid.value = s;
        
        tool.mc_token.resh_mc_token(s).then((res)=>{
            
          var token_obj = JSON.parse(localStorage.getItem('MCtoken'));//前端插件token对象

          var t = token_obj[s].token // 前端插件token
          
          token.value = t

            // 入参：：s:店铺id t:前端插件token
            // Load_MessagePlus(s,t) // 加载消息组件


        })
      
      })

    })
    

    // 退出登录方法
    const Login_out = () => {

      axios.get(API.LoginAPI.url.loginout).then((res)=>{

        // console.log(res)
        
        if(res.data === "login out True"){

          router.push('/')  // 前端路由
          
        }
      
      })
      
      // console.log('点击退出方法：注销后、进入login页面')

    }

    // 封装================显示消息插件方法
    const Load_MessagePlus = async (shop_id, token) => {

      try {
          
          await tool.Fun_.loadScript(API.AppSrtoreAPI.shoptool.MessagePlus_SDK, {crossOrigin: 'anonymous' }).then(()=>{

            ecopen.start({
                "appId":"583",
                "shopId":shop_id,
                "token":token,
                // "componentId": 317,
                blockedDistributeComponents: [317,524],
                "extra": {}
            });
            
            ecopen.bixi(myDiv.value, {
                // "appId":"583",
                // "shopId":shop_id,
                // "token":token,
                "componentId": 317,
                "extra": {},
            })
            
            // 全局挂在埋点上报方法
            store.report = ecopen.__internal_tea__(shop_id);

          })

      } catch (e) {

          console.error(e)

      }
    }



    return{
      myDiv,
      Aititle,
      store,
      props,
      Login_out,
      bottom,
    }
  }
})
</script>

<style scoped>
.logo_text{width: 34%; float: left;font-size: 18px;}
.head{text-align:'center';height: 44px;padding: 6px 10px 0 16px;line-height: '64px';background-color: '#fff';border-bottom: 1px #f2f2f2 solid;}
.op_component_base_container{height:30px !important}
.right_tips{float: right; color: dimgray;margin: 12px 20px 0 0;}
</style>